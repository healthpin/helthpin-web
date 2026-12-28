import "server-only";

import { NextResponse, type NextRequest } from "next/server";

import { ACCESS_COOKIE, REFRESH_COOKIE, sessionCookies, type SessionTokens } from "./cookies";
import { getTokenRole, isTokenExpired } from "./jwt";
import { refreshSessionTokens } from "./refresh";
import type { WebRole } from "./roles";

/** Wraps a Route Handler that acts as the signed-in hospital (IsHospital in Django). */
export function hospitalRoute(request: NextRequest, handler: RouteWork): Promise<NextResponse> {
  return accountRoute(request, ["hospital"], handler);
}

type RouteWork = (accessToken: string) => Promise<NextResponse>;

/**
 * Wraps a Route Handler that acts as the signed-in account.
 *
 * Pages are covered by proxy.ts, but it skips /api, so this does the same
 * job here: it refuses account types not in `roles`, swaps an expired access token for
 * a new pair (writing the new cookies back), and for changes checks that the
 * request really comes from this site. Django's permissions are what
 * actually authorize the call; the browser never sees a token.
 */
export async function accountRoute(
  request: NextRequest,
  roles: readonly WebRole[],
  handler: RouteWork,
): Promise<NextResponse> {
  if (request.method !== "GET") {
    const origin = request.headers.get("origin");
    if (origin && new URL(origin).host !== request.nextUrl.host) {
      return failure(403, "forbidden", "This request was not made from the dashboard.");
    }
  }

  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;
  let access = request.cookies.get(ACCESS_COOKIE)?.value;
  const role = getTokenRole(refresh);
  if (!refresh || isTokenExpired(refresh, 0) || !role || !roles.includes(role)) {
    return failure(401, "session_expired", "Your session has expired. Please sign in again.");
  }

  let renewed: SessionTokens | null = null;
  if (!access || isTokenExpired(access)) {
    try {
      renewed = await refreshSessionTokens(refresh);
      access = renewed.access;
    } catch {
      return failure(401, "session_expired", "Your session has expired. Please sign in again.");
    }
  }

  const response = await handler(access);
  if (renewed) {
    for (const cookie of sessionCookies(renewed)) {
      response.cookies.set(cookie.name, cookie.value, cookie.options);
    }
  }
  return response;
}

export function failure(status: number, code: string, message: string): NextResponse {
  return NextResponse.json({ success: false, code, message }, { status });
}
