import "server-only";

import { endImpersonation } from "@/features/main-admins/api/mainAdminsApi";

import type { SessionTokens } from "./cookies";
import { isTokenExpired } from "./jwt";
import { refreshOnce } from "./refresh";

/**
 * Ends "Login as Admin" and returns the Super Admin's own session, renewed
 * from the refresh token kept in RETURN_COOKIE. Null if that session is over.
 */
export async function restoreSuperAdmin(returnToken: string | undefined): Promise<SessionTokens | null> {
  if (!returnToken || isTokenExpired(returnToken, 0)) return null;
  let tokens: SessionTokens;
  try {
    tokens = await refreshOnce(returnToken);
  } catch {
    return null;
  }
  // If this fails, Django's time limit ends it; the browser drops its tokens anyway.
  await endImpersonation(tokens.access).catch(() => {});
  return tokens;
}
