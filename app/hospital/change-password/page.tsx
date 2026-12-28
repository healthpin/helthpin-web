import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { LogoutButton } from "@/components/header/LogoutButton";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { InitialPasswordForm } from "@/features/hospital-portal/components/InitialPasswordForm";
import { getHospitalSession, SESSION_EXPIRED_URL } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Change password" };

/**
 * First sign-in of a hospital created by a bulk upload. It can't be skipped:
 * every other hospital page redirects here (requireHospital), and Django
 * refuses every hospital API until the initial password is replaced.
 */
export default async function ChangePasswordPage() {
  const session = await getHospitalSession();
  if (session.status !== "authenticated") redirect(SESSION_EXPIRED_URL);
  const hospital = session.account;
  if (!hospital.must_change_password) redirect("/hospital/dashboard");

  return (
    <AuthLayout>
      <div className="mb-6">
        <h1 className="text-[1.75rem] font-bold tracking-[-0.03em] text-ink">Set your password</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Welcome, {hospital.name}. Replace your initial password to open your dashboard. You&apos;ll keep signing in
          with <span className="break-all font-medium text-ink">{hospital.email}</span>.
        </p>
      </div>
      <InitialPasswordForm />
      <div className="mt-4 flex justify-center">
        <LogoutButton />
      </div>
    </AuthLayout>
  );
}
