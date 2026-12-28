import type { Metadata } from "next";

import { MAIN_ADMIN_IMPORTS } from "@/features/hospital-imports/area";
import { ImportView } from "@/features/hospital-imports/components/ImportView";
import { requireMainAdmin } from "@/lib/auth/session";
import { pageNumber, queryValue } from "@/lib/forms";

export const metadata: Metadata = { title: "Hospital import" };

export default async function HospitalImportPage({ params, searchParams }: PageProps<"/main-admin/bulk-upload/[id]">) {
  await requireMainAdmin();
  const query = await searchParams;
  return (
    <ImportView
      area={MAIN_ADMIN_IMPORTS}
      id={(await params).id}
      status={queryValue(query.status)}
      page={pageNumber(query.page)}
    />
  );
}
