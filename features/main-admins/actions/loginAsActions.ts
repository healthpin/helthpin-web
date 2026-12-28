"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { DjangoApiError } from "@/lib/api/django";
import { withAdminToken } from "@/lib/auth/adminRequest";
import { ACCESS_COOKIE, REFRESH_COOKIE, RETURN_COOKIE, returnCookie, sessionCookies, type SessionTokens } from "@/lib/auth/cookies";
import { restoreSuperAdmin } from "@/lib/auth/impersonation";
import { ROLE_HOME } from "@/lib/auth/roles";
import { SESSION_EXPIRED_URL } from "@/lib/auth/session";

import { startImpersonation } from "../api/mainAdminsApi";

/**
 * "Login as Admin". Django checks the Super Admin and issues a separate,
 * recorded session for the Main Admin; the Super Admin's own refresh token
 * waits in another httpOnly cookie. Returns only when it failed.
 */
export async function loginAsMainAdminAction(id: number): Promise<{ message: string }> {
  let tokens: SessionTokens;
  try {
    tokens = await withAdminToken((token) => startImpersonation(token, id));
  } catch (error) {
    if (error instanceof DjangoApiError) return { message: error.message };
    throw error;
  }
  const store = await cookies();
  const own = store.get(REFRESH_COOKIE)?.value;
  if (!own) redirect(SESSION_EXPIRED_URL);
  for (const { name, value, options } of [returnCookie(own), ...sessionCookies(tokens)]) store.set(name, value, options);
  redirect(ROLE_HOME.main_admin);
}

/** "Return to Super Admin", without signing in again. */
export async function returnToSuperAdminAction(): Promise<void> {
  const store = await cookies();
  const tokens = await restoreSuperAdmin(store.get(RETURN_COOKIE)?.value);
  store.delete(RETURN_COOKIE);
  if (!tokens) {
    store.delete(ACCESS_COOKIE);
    store.delete(REFRESH_COOKIE);
    redirect("/login?expired=1");
  }
  for (const { name, value, options } of sessionCookies(tokens)) store.set(name, value, options);
  redirect(ROLE_HOME.super_admin);
}
