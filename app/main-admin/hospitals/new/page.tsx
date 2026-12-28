import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/PageHeader";
import { getDirectoryFilters } from "@/features/hospital-directory/api/directoryApi";
import { HospitalForm } from "@/features/managed-hospitals/components/HospitalForm";
import { loadDirectoryHospital } from "@/features/managed-hospitals/loadHospital";
import { withMainAdminToken } from "@/lib/auth/mainAdminRequest";
import { requireMainAdmin } from "@/lib/auth/session";
import { queryValue } from "@/lib/forms";

export const metadata: Metadata = { title: "Add Hospital" };

export default async function AddHospitalPage({ searchParams }: PageProps<"/main-admin/hospitals/new">) {
  await requireMainAdmin();
  // ?directory=<id>: create the login of an assigned hospital.
  const directoryId = queryValue((await searchParams).directory);
  const listed = directoryId ? (await loadDirectoryHospital(directoryId)).details : undefined;
  const { states } = await withMainAdminToken((token) => getDirectoryFilters(token));

  return (
    <>
      <PageHeader
        title={listed ? "Create hospital login" : "Add Hospital"}
        description={listed ? "The hospital can sign in once it has a login." : "The hospital is added to the Health Pin directory and to your account."}
      />
      <HospitalForm listed={listed} states={states} />
    </>
  );
}
