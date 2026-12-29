"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

import { DjangoApiError } from "@/lib/api/django";
import { ACCESS_COOKIE, REFRESH_COOKIE, RETURN_COOKIE, sessionCookies } from "@/lib/auth/cookies";
import { restoreSuperAdmin } from "@/lib/auth/impersonation";
import { isPathAllowedFor, ROLE_HOME } from "@/lib/auth/roles";
import { CHANGE_PASSWORD_URL } from "@/lib/auth/session";

import { loginRequest, logoutRequest } from "../api/authApi";
import type { LoginFormState } from "../types/auth";
import { hasErrors, safeRedirectPath, validateLoginInput } from "../validation";

async function clientIp(): Promise<string | null> {
  const requestHeaders = await headers();
  return (
    requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    requestHeaders.get("x-real-ip")
  );
}

/**
 * Login form submit, for Super Admins and hospitals alike. Runs on the
 * Next.js server; the password goes straight to Django, and the account's
 * role (from Django) decides where to go.
 */
export async function loginAction(
  _previous: LoginFormState,
  formData: FormData,
): Promise<LoginFormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const requested = safeRedirectPath(formData.get("next"));

  const fieldErrors = validateLoginInput(email, password);
  if (hasErrors(fieldErrors)) return { fieldErrors, email };

  let session;
  try {
    session = await loginRequest(email, password, await clientIp());
  } catch (error) {
    if (error instanceof DjangoApiError) {
      if (error.code === "validation_error" && error.fieldErrors) {
        return {
          email,
          fieldErrors: {
            email: error.fieldErrors.email?.[0],
            password: error.fieldErrors.password?.[0],
          },
        };
      }
      // invalid_credentials, throttled, network_error, ...: Django's message.
      return { email, message: error.message };
    }
    throw error;
  }

  const cookieStore = await cookies();
  // Never leave someone else's session to return to.
  cookieStore.delete(RETURN_COOKIE);
  for (const cookie of sessionCookies(session)) {
    cookieStore.set(cookie.name, cookie.value, cookie.options);
  }
  const { role, roles } = session.user;
  // Only saves a hop: every hospital page and API enforces this on its own.
  if (session.user.hospital?.must_change_password) redirect(CHANGE_PASSWORD_URL);
  // Honour ?next= only inside the account's own area(s).
  redirect(requested && isPathAllowedFor(roles, requested) ? requested : ROLE_HOME[role]);
}

/**
 * Sign out: revoke the refresh token on Django, then drop the cookies. During
 * "Login as Admin" this also ends that and the Super Admin's own session.
 */
export async function logoutAction(): Promise<void> {
  const cookieStore = await cookies();
  const access = cookieStore.get(ACCESS_COOKIE)?.value;
  const refresh = cookieStore.get(REFRESH_COOKIE)?.value;

  const returnToken = cookieStore.get(RETURN_COOKIE)?.value;

  cookieStore.delete(ACCESS_COOKIE);
  cookieStore.delete(REFRESH_COOKIE);
  cookieStore.delete(RETURN_COOKIE);
  if (access && refresh) await logoutRequest(access, refresh);
  const own = await restoreSuperAdmin(returnToken);
  if (own) await logoutRequest(own.access, own.refresh);

  redirect("/login");
}
