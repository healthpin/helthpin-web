import { NextResponse, type NextRequest } from "next/server";

import { ACCESS_COOKIE, REFRESH_COOKIE, RETURN_COOKIE, sessionCookies } from "@/lib/auth/cookies";
import { restoreSuperAdmin } from "@/lib/auth/impersonation";
import { ROLE_HOME } from "@/lib/auth/roles";

/**
 * Server Components can't change cookies, so when the session check finds a
 * dead session it redirects here: clear the cookies, then go to /login.
 * If it was a "Login as Admin" session, the Super Admin's own one comes back.
 */
export async function GET(request: NextRequest) {
  const own = await restoreSuperAdmin(request.cookies.get(RETURN_COOKIE)?.value);
  if (own) {
    const back = NextResponse.redirect(new URL(ROLE_HOME.super_admin, request.url));
    for (const { name, value, options } of sessionCookies(own)) back.cookies.set(name, value, options);
    back.cookies.delete(RETURN_COOKIE);
    return back;
  }

  const response = NextResponse.redirect(new URL("/login?expired=1", request.url));
  response.cookies.delete(ACCESS_COOKIE);
  response.cookies.delete(REFRESH_COOKIE);
  response.cookies.delete(RETURN_COOKIE);
  return response;
}
