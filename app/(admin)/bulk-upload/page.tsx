import type { Metadata } from "next";

import { SUPER_ADMIN_IMPORTS } from "@/features/hospital-imports/area";
import { UploadView } from "@/features/hospital-imports/components/UploadView";
import { requireSuperAdmin } from "@/lib/auth/session";
import { pageNumber } from "@/lib/forms";

export const metadata: Metadata = { title: "Bulk Hospital Upload" };

export default async function BulkUploadPage({ searchParams }: PageProps<"/bulk-upload">) {
  await requireSuperAdmin();
  return <UploadView area={SUPER_ADMIN_IMPORTS} page={pageNumber((await searchParams).page)} />;
}
