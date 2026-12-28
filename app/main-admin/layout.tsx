import type { ReactNode } from "react";

import { AccessDenied } from "@/components/layout/AccessDenied";
import { AppShell } from "@/components/layout/AppShell";
import { ImpersonationBanner } from "@/features/main-admins/components/ImpersonationBanner";
import { getMainAdminSession } from "@/lib/auth/session";

/**
 * Main Admin area (/main-admin/...). Django decides who gets in: this layout
 * asks GET /main-admin/auth/me/, which only active Main Admins pass. Pages
 * check again (requireMainAdmin), because layouts are not re-rendered on
 * every navigation.
 */
export default async function MainAdminLayout({ children }: { children: ReactNode }) {
  const session = await getMainAdminSession();
  // proxy.ts sends "/" to the account's own dashboard.
  if (session.status === "forbidden") return <AccessDenied homeHref="/" />;

  return (
    <AppShell
      area="main-admin"
      account={{ name: session.account.name, detail: session.account.email }}
      banner={session.account.impersonated && <ImpersonationBanner name={session.account.name} />}
    >
      {children}
    </AppShell>
  );
}
