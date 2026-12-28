import { getTokenExpiry } from "./jwt";

/**
 * The admin session lives in two httpOnly cookies, so page JavaScript can
 * never read the JWTs (an XSS bug can't steal them). No Node-only imports:
 * shared by proxy.ts, Server Actions and Route Handlers.
 */
export const ACCESS_COOKIE = "hp_admin_access";
export const REFRESH_COOKIE = "hp_admin_refresh";
/**
 * The Super Admin's own refresh token while they work as a Main Admin
 * ("Login as Admin"). Only read to return to that session.
 */
export const RETURN_COOKIE = "hp_admin_return";

export interface SessionTokens {
  access: string;
  refresh: string;
}

export interface CookieToSet {
  name: string;
  value: string;
  options: {
    httpOnly: true;
    secure: boolean;
    sameSite: "lax";
    path: "/";
    maxAge: number;
  };
}

function secondsUntil(token: string, fallback: number): number {
  const exp = getTokenExpiry(token);
  if (exp === null) return fallback;
  return Math.max(0, Math.floor(exp - Date.now() / 1000));
}

/** Lives exactly as long as its token. */
function tokenCookie(name: string, token: string, fallback: number): CookieToSet {
  const secure = process.env.NODE_ENV === "production";
  return {
    name,
    value: token,
    options: { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: secondsUntil(token, fallback) },
  };
}

const REFRESH_SECONDS = 7 * 24 * 3600;

/** Cookies for a fresh session. */
export function sessionCookies(tokens: SessionTokens): CookieToSet[] {
  return [
    tokenCookie(ACCESS_COOKIE, tokens.access, 15 * 60),
    tokenCookie(REFRESH_COOKIE, tokens.refresh, REFRESH_SECONDS),
  ];
}

export function returnCookie(refreshToken: string): CookieToSet {
  return tokenCookie(RETURN_COOKIE, refreshToken, REFRESH_SECONDS);
}
