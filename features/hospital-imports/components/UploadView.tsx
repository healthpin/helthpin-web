import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ClipboardIcon } from "@/components/ui/icons";
import { Pagination } from "@/components/ui/Pagination";
import { withAdminToken } from "@/lib/auth/adminRequest";

import { listImports } from "../api/hospitalImportsApi";
import type { ImportArea } from "../area";
import { DownloadLink } from "./DownloadLink";
import { ImportHistory } from "./ImportHistory";
import { UploadForm } from "./UploadForm";

/** Bulk Hospital Upload: template, upload and import history. */
export async function UploadView({ area, page }: { area: ImportArea; page: number }) {
  const data = await withAdminToken((token) => listImports(token, page));

  return (
    <>
      <PageHeader
        title="Bulk Hospital Upload"
        description="Add many hospitals from an Excel file. You review every row before anything is saved."
        actions={<DownloadLink href="/api/hospital-imports/template">Download Excel template</DownloadLink>}
      />
      <Card className="p-5 sm:p-6">
        <UploadForm base={area.base} />
        <p className="mt-4 text-sm leading-6 text-muted">
          Keep the template&apos;s columns and replace its sample row. Every column is required except latitude and
          longitude, which place the hospital in the app&apos;s nearby search.
        </p>
      </Card>

      <h3 className="mb-3 mt-8 text-lg font-semibold text-ink">Import history</h3>
      <Card className="overflow-hidden">
        {data.results.length > 0 ? (
          <ImportHistory imports={data.results} area={area} />
        ) : (
          <EmptyState icon={ClipboardIcon} title="No imports yet" description="Files you import will be listed here with their results." />
        )}
      </Card>
      <Pagination
        page={data.page}
        totalPages={data.total_pages}
        totalCount={data.count}
        pageSize={data.page_size}
        hrefForPage={(target) => `${area.base}?page=${target}`}
      />
    </>
  );
}
