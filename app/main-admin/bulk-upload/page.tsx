import type { Metadata } from "next";

import { MAIN_ADMIN_IMPORTS } from "@/features/hospital-imports/area";
import { UploadView } from "@/features/hospital-imports/components/UploadView";
import { requireMainAdmin } from "@/lib/auth/session";
import { pageNumber } from "@/lib/forms";

export const metadata: Metadata = { title: "Bulk Hospital Upload" };

export default async function BulkUploadPage({ searchParams }: PageProps<"/main-admin/bulk-upload">) {
  await requireMainAdmin();
  return <UploadView area={MAIN_ADMIN_IMPORTS} page={pageNumber((await searchParams).page)} />;
}
