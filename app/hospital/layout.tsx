import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { AppShell } from "@/components/layout/AppShell";
import { PaymentReminder } from "@/features/subscriptions/components/PaymentReminder";
import { getHospitalSubscriptionState } from "@/features/subscriptions/lib/access";
import { getHospitalSession, hasBothDashboards, SESSION_EXPIRED_URL } from "@/lib/auth/session";

/**
 * Hospital area (/hospital/...). Django decides who gets in: this layout
 * asks GET /hospital/auth/me/, which only hospital accounts pass.
 *
 * Subscription access is enforced per page (requireSubscribedHospital) and by
 * Django on every restricted API; the layout only reflects it (navbar status,
 * locked sidebar items). Layouts are not re-rendered on every client
 * navigation, so they must not be the gate.
 */
export default async function HospitalLayout({ children }: { children: ReactNode }) {
  const session = await getHospitalSession();
  // proxy.ts only lets hospitals in, so a refusal means the account has since
  // changed: sign in again to get its current roles.
  if (session.status === "forbidden") redirect(SESSION_EXPIRED_URL);

  const hospital = session.account;
  // No workspace around the Change Password page while it is still required.
  if (hospital.must_change_password) return children;

  // A failure only hides the status chip; it never takes the workspace down.
  const state = await getHospitalSubscriptionState();
  return (
    <AppShell
      area="hospital"
      account={{ name: hospital.name, detail: hospital.email }}
      switcher={await hasBothDashboards()}
      locked={state ? !state.subscription.has_access : false}
      headerAside={state ? <PaymentReminder subscription={state.subscription} hospitalId={hospital.id} /> : undefined}
    >
      {children}
    </AppShell>
  );
}
