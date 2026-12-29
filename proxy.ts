import { NextResponse, type NextRequest } from "next/server";

import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  RETURN_COOKIE,
  sessionCookies,
  type SessionTokens,
} from "@/lib/auth/cookies";
import { getTokenRoles, isTokenExpired } from "@/lib/auth/jwt";
import { refreshOnce } from "@/lib/auth/refresh";
import { isPathAllowedFor, ROLE_HOME } from "@/lib/auth/roles";

/**
 * Runs before every page. Based only on the cookies (fast, no API call):
 *
 * 1. Routing: no session -> /login; signed in on /login or on the other
 *    account type's area -> that account's own dashboard
 *    (super_admin -> /dashboard, hospital -> /hospital/dashboard). A hospital
 *    that is also a Main Admin moves freely between those two areas.
 * 2. Token refresh: an expired access token is swapped for a new pair before
 *    the page renders, so pages always get a working token.
 *
 * The roles come from the token's `roles` claim. This is routing only: every
 * page then asks Django, whose permissions decide (lib/auth/session.ts).
 */

const SESSION_EXPIRED_PATH = "/api/auth/session-expired";

function clearSession(response: NextResponse): NextResponse {
  response.cookies.delete(ACCESS_COOKIE);
  response.cookies.delete(REFRESH_COOKIE);
  response.cookies.delete(RETURN_COOKIE);
  return response;
}

function toLogin(request: NextRequest): NextResponse {
  // Only the "Login as Admin" session is over: back to the Super Admin's own.
  if (!isTokenExpired(request.cookies.get(RETURN_COOKIE)?.value, 0)) {
    return NextResponse.redirect(new URL(SESSION_EXPIRED_PATH, request.url), 303);
  }
  const url = new URL("/login", request.url);
  const { pathname, search } = request.nextUrl;
  if (pathname !== "/") url.searchParams.set("next", pathname + search);
  return clearSession(NextResponse.redirect(url));
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const access = request.cookies.get(ACCESS_COOKIE)?.value;
  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;
  const hasSession = Boolean(refresh) && !isTokenExpired(refresh, 0);
  // Tokens from before roles were added have no claim: treat as signed out.
  const roles = getTokenRoles(refresh);
  const [role] = roles;

  if (pathname === "/login") {
    return hasSession && role
      ? NextResponse.redirect(new URL(ROLE_HOME[role], request.url))
      : NextResponse.next();
  }

  // Every other matched path needs a session of the right kind.
  if (!hasSession || !role) return toLogin(request);
  if (pathname === "/" || !isPathAllowedFor(roles, pathname)) {
    return NextResponse.redirect(new URL(ROLE_HOME[role], request.url));
  }
  if (!isTokenExpired(access)) return NextResponse.next();

  let tokens: SessionTokens;
  try {
    tokens = await refreshOnce(refresh!);
  } catch {
    return toLogin(request); // refresh token revoked or expired
  }

  // Give this request the new token (the page reads request cookies) ...
  request.cookies.set(ACCESS_COOKIE, tokens.access);
  request.cookies.set(REFRESH_COOKIE, tokens.refresh);
  const response = NextResponse.next({ request: { headers: request.headers } });
  // ... and the browser too.
  for (const cookie of sessionCookies(tokens)) {
    response.cookies.set(cookie.name, cookie.value, cookie.options);
  }
  return response;
}

export const config = {
  matcher: [
    // Everything except API routes, Next.js internals and static files.
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:jpg|jpeg|png|svg|ico|webp)$).*)",
  ],
};
