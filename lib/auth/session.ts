import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { fetchCurrentAdmin, fetchCurrentMainAdmin } from "@/features/authentication/api/authApi";
import type { AdminUser, MainAdminUser } from "@/features/authentication/types/auth";
import { fetchCurrentHospital } from "@/features/hospital-portal/api/hospitalPortalApi";
import type { CurrentHospital } from "@/features/hospital-portal/types/hospitalPortal";
import { DjangoApiError } from "@/lib/api/django";

import { ACCESS_COOKIE, REFRESH_COOKIE } from "./cookies";
import { getTokenRoles } from "./jwt";

/** Where to send someone whose session can't be used any more. */
export const SESSION_EXPIRED_URL = "/api/auth/session-expired";

/** Where a hospital replaces its initial password. */
export const CHANGE_PASSWORD_URL = "/hospital/change-password";

type Session<T> = { status: "authenticated"; account: T; accessToken: string } | { status: "forbidden" };

export type AdminSession = Session<AdminUser>;
export type HospitalSession = Session<CurrentHospital>;

/**
 * The real access check (the "data access layer"): asks Django who the
 * token belongs to. Django's IsSuperAdmin / IsHospital permission decides;
 * this app only reacts:
 *
 *   no / invalid / expired token -> clear the cookies, go to /login
 *   valid token, wrong kind of account (403) -> "forbidden"
 */
async function verify<T>(fetchAccount: (token: string) => Promise<T>): Promise<Session<T>> {
  const accessToken = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!accessToken) redirect(SESSION_EXPIRED_URL);

  try {
    const account = await fetchAccount(accessToken);
    return { status: "authenticated", account, accessToken };
  } catch (error) {
    if (error instanceof DjangoApiError && error.isForbidden) return { status: "forbidden" };
    if (error instanceof DjangoApiError && error.isUnauthorized) redirect(SESSION_EXPIRED_URL);
    throw error; // Network/server problems: shown by the error boundary.
  }
}

/** Super Admin session, memoised per request (layouts and pages share it). */
export const getAdminSession = cache(() => verify(fetchCurrentAdmin));

/** Hospital session, memoised per request. */
export const getHospitalSession = cache(() => verify(fetchCurrentHospital));

/** Main Admin session, memoised per request. */
export const getMainAdminSession = cache(() => verify(fetchCurrentMainAdmin));

/**
 * Whether to offer the dashboard switcher: this account is a hospital and a
 * Main Admin. Read from the same token as proxy.ts, so both always agree.
 */
export async function hasBothDashboards(): Promise<boolean> {
  const roles = getTokenRoles((await cookies()).get(REFRESH_COOKIE)?.value);
  return roles.includes("hospital") && roles.includes("main_admin");
}

/** For Super Admin Server Components. */
export async function requireSuperAdmin(): Promise<AdminUser> {
  const session = await getAdminSession();
  if (session.status !== "authenticated") redirect(SESSION_EXPIRED_URL);
  return session.account;
}

/** For Main Admin Server Components. */
export async function requireMainAdmin(): Promise<MainAdminUser> {
  const session = await getMainAdminSession();
  if (session.status !== "authenticated") redirect(SESSION_EXPIRED_URL);
  return session.account;
}

/**
 * For hospital Server Components. A hospital still on its initial password
 * can only open the Change Password page; Django refuses it everything else.
 */
export async function requireHospital(): Promise<CurrentHospital> {
  const session = await getHospitalSession();
  if (session.status !== "authenticated") redirect(SESSION_EXPIRED_URL);
  if (session.account.must_change_password) redirect(CHANGE_PASSWORD_URL);
  return session.account;
}
