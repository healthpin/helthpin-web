import type { SessionTokens } from "./cookies";
import { serverEnv } from "@/lib/config/env";

/**
 * Swaps a refresh token for a new pair (Simple JWT rotation, shared with the
 * mobile app). Kept free of `server-only` imports because proxy.ts uses it.
 * Throws if Django rejects the token or can't be reached.
 */
export async function refreshSessionTokens(refreshToken: string): Promise<SessionTokens> {
  const baseUrl = serverEnv.apiBaseUrl;

  const response = await fetch(`${baseUrl}/auth/token/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ refresh: refreshToken }),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`Token refresh failed (${response.status}).`);

  const data = (await response.json()) as Partial<SessionTokens>;
  if (!data.access || !data.refresh) throw new Error("Token refresh returned no tokens.");
  return { access: data.access, refresh: data.refresh };
}

// Concurrent requests (e.g. prefetches) arriving with the same expired token
// share one refresh: refresh tokens rotate, so a second refresh would fail.
const inFlight = new Map<string, Promise<SessionTokens>>();

export function refreshOnce(refreshToken: string): Promise<SessionTokens> {
  let pending = inFlight.get(refreshToken);
  if (!pending) {
    pending = refreshSessionTokens(refreshToken);
    inFlight.set(refreshToken, pending);
    // Keep the result briefly for stragglers, then forget it.
    pending.finally(() => setTimeout(() => inFlight.delete(refreshToken), 10_000)).catch(() => {});
  }
  return pending;
}
