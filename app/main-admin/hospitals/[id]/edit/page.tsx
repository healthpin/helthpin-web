import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/PageHeader";
import { getDirectoryFilters } from "@/features/hospital-directory/api/directoryApi";
import { HospitalForm } from "@/features/managed-hospitals/components/HospitalForm";
import { loadHospital } from "@/features/managed-hospitals/loadHospital";
import { withMainAdminToken } from "@/lib/auth/mainAdminRequest";
import { requireMainAdmin } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Edit hospital" };

export default async function EditHospitalPage({ params }: PageProps<"/main-admin/hospitals/[id]/edit">) {
  await requireMainAdmin();
  const hospital = await loadHospital((await params).id);
  const { states } = await withMainAdminToken((token) => getDirectoryFilters(token));

  return (
    <>
      <PageHeader title={`Edit ${hospital.name}`} />
      <HospitalForm hospital={hospital} states={states} />
    </>
  );
}
