import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/PageHeader";
import { getDirectoryFilters } from "@/features/hospital-directory/api/directoryApi";
import { HospitalForm } from "@/features/managed-hospitals/components/HospitalForm";
import { withMainAdminToken } from "@/lib/auth/mainAdminRequest";
import { requireMainAdmin } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Add Hospital" };

export default async function AddHospitalPage() {
  await requireMainAdmin();
  const { states } = await withMainAdminToken((token) => getDirectoryFilters(token));

  return (
    <>
      <PageHeader title="Add Hospital" description="The hospital is added to the Health Pin directory and to your account." />
      <HospitalForm states={states} />
    </>
  );
}
