import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { AppShell } from "@/components/layout/AppShell";
import { ImpersonationBanner } from "@/features/main-admins/components/ImpersonationBanner";
import { getMainAdminSession, hasBothDashboards, SESSION_EXPIRED_URL } from "@/lib/auth/session";

/**
 * Main Admin area (/main-admin/...). Django decides who gets in: this layout
 * asks GET /main-admin/auth/me/, which only active Main Admins pass. Pages
 * check again (requireMainAdmin), because layouts are not re-rendered on
 * every navigation.
 */
export default async function MainAdminLayout({ children }: { children: ReactNode }) {
  const session = await getMainAdminSession();
  // proxy.ts only lets Main Admins in, so a refusal means that access has since
  // been removed (Remove Admin): sign in again to get the current roles.
  if (session.status === "forbidden") redirect(SESSION_EXPIRED_URL);

  return (
    <AppShell
      area="main-admin"
      account={{ name: session.account.name, detail: session.account.email }}
      switcher={await hasBothDashboards()}
      banner={session.account.impersonated && <ImpersonationBanner name={session.account.name} />}
    >
      {children}
    </AppShell>
  );
}
