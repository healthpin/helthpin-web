/**
 * Which part of the app each account type uses. Shared by proxy.ts (no
 * Node-only imports) and server code.
 *
 *   super_admin -> /dashboard, ... (everything outside the other two areas)
 *   main_admin  -> /main-admin/...
 *   hospital    -> /hospital/...
 *
 * A hospital that is also a Main Admin has both roles and uses both areas.
 *
 * This only routes people to the right place. Django's permissions
 * (IsSuperAdmin, IsMainAdmin, IsHospital) decide what each account can actually do.
 */
export type WebRole = "super_admin" | "main_admin" | "hospital";

export const ROLE_HOME: Record<WebRole, string> = {
  super_admin: "/dashboard",
  main_admin: "/main-admin/dashboard",
  hospital: "/hospital/dashboard",
};

export function isWebRole(value: unknown): value is WebRole {
  return value === "super_admin" || value === "main_admin" || value === "hospital";
}

/** The account type an area belongs to. */
function areaOwner(pathname: string): WebRole {
  const isIn = (base: string) => pathname === base || pathname.startsWith(`${base}/`);
  if (isIn("/hospital")) return "hospital";
  if (isIn("/main-admin")) return "main_admin";
  return "super_admin";
}

/** Whether an account with these roles belongs on `pathname`. */
export function isPathAllowedFor(roles: readonly WebRole[], pathname: string): boolean {
  return roles.includes(areaOwner(pathname));
}
