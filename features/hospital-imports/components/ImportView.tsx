import Link from "next/link";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card } from "@/components/ui/Card";
import { ArrowLeftIcon } from "@/components/ui/icons";
import { Pagination } from "@/components/ui/Pagination";
import { DjangoApiError } from "@/lib/api/django";
import { withAdminToken } from "@/lib/auth/adminRequest";
import { toQueryString } from "@/lib/forms";
import { cn } from "@/lib/utils/cn";
import { formatDate } from "@/lib/utils/format";

import { getImport, listImportRows } from "../api/hospitalImportsApi";
import type { ImportArea } from "../area";
import type { HospitalImport, RowStatus } from "../types/hospitalImport";
import { DownloadLink } from "./DownloadLink";
import { ImportRows } from "./ImportRows";
import { ImportRunner } from "./ImportRunner";

async function load(id: string, status: string, page: number) {
  if (!/^\d{1,12}$/.test(id)) notFound();
  try {
    return await withAdminToken((token) =>
      Promise.all([getImport(token, Number(id)), listImportRows(token, Number(id), { status, page })]));
  } catch (error) {
    if (error instanceof DjangoApiError && error.status === 404) notFound();
    throw error;
  }
}

/** The numbers to check before importing, or the report afterwards. */
function summary({ status, total, counts }: HospitalImport): [string, number][] {
  if (status === "preview") {
    return [
      ["Total records", total],
      ["Valid", total - counts.invalid],
      ["Invalid", counts.invalid],
      ["Duplicates", counts.duplicate],
      ["Ready to import", counts.valid],
    ];
  }
  return [
    ["Records processed", total - counts.valid],
    ["Hospitals created", counts.imported],
    // Created together with the hospital, or not at all.
    ["Login accounts created", counts.imported],
    ["Failed", counts.invalid + counts.failed],
    ["Duplicates skipped", counts.duplicate],
  ];
}

const TABS: { status: RowStatus; label: string }[] = [
  { status: "valid", label: "Ready" },
  { status: "imported", label: "Imported" },
  { status: "invalid", label: "Invalid" },
  { status: "failed", label: "Failed" },
  { status: "duplicate", label: "Duplicates" },
];

/** One uploaded file: preview and confirmation first, report once imported. */
export async function ImportView({ area, id, status, page }: { area: ImportArea; id: string; status: string; page: number }) {
  const [batch, rows] = await load(id, status, page);
  const { counts } = batch;
  const isPreview = batch.status === "preview";
  const notImported = counts.invalid + counts.failed + counts.duplicate;
  const href = (query: { status: string; page?: number }) => `${area.base}/${batch.id}?${toQueryString(query)}`;
  const tabs = [
    { status: "", label: "All", count: batch.total },
    ...TABS.map((tab) => ({ ...tab, count: counts[tab.status] })).filter((tab) => tab.count > 0),
  ];

  return (
    <>
      <Link href={area.base} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline">
        <ArrowLeftIcon width={16} height={16} />
        Back to Bulk Hospital Upload
      </Link>
      <PageHeader
        title={isPreview ? "Review before importing" : "Import report"}
        description={`${batch.file_name}, uploaded ${formatDate(batch.created_at)}${batch.is_mine ? "" : ` by ${batch.uploaded_by}`}`}
        actions={
          <>
            {notImported > 0 && (
              <DownloadLink href={`/api/hospital-imports/${batch.id}/failed-rows`}>
                {isPreview ? "Download rows with problems" : "Download failed records"}
              </DownloadLink>
            )}
            <ButtonLink href={area.base} variant="secondary">
              {isPreview ? "Upload corrected file" : "Upload another file"}
            </ButtonLink>
          </>
        }
      />

      <div className="grid gap-5">
        <Card className="overflow-hidden">
          <dl className="grid grid-cols-2 gap-px bg-line sm:grid-cols-3 lg:grid-cols-5">
            {summary(batch).map(([label, value]) => (
              <div key={label} className="bg-surface p-5 last:col-span-2 sm:last:col-span-2 lg:last:col-span-1">
                <dt className="text-sm font-medium text-muted">{label}</dt>
                <dd className="mt-1.5 text-2xl font-bold tabular-nums tracking-tight text-ink">{value}</dd>
              </div>
            ))}
          </dl>
        </Card>

        {batch.is_mine && batch.status !== "completed" && <ImportRunner key={batch.id} batch={batch} />}

        <Card className="overflow-hidden">
          <nav aria-label="Filter rows" className="flex flex-wrap gap-1 border-b border-line p-3">
            {tabs.map((tab) => (
              <Link
                key={tab.status}
                href={href({ status: tab.status })}
                aria-current={tab.status === status ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium",
                  tab.status === status ? "bg-brand-soft text-brand" : "text-muted hover:bg-surface-low hover:text-ink",
                )}
              >
                {tab.label} <span className="tabular-nums">{tab.count}</span>
              </Link>
            ))}
          </nav>
          {rows.results.length > 0 ? (
            <ImportRows rows={rows.results} hospitalHref={area.hospitalHref} />
          ) : (
            <p className="px-5 py-10 text-center text-sm text-muted">No rows with this result.</p>
          )}
        </Card>
      </div>
      <Pagination
        page={rows.page}
        totalPages={rows.total_pages}
        totalCount={rows.count}
        pageSize={rows.page_size}
        hrefForPage={(target) => href({ status, page: target })}
      />
    </>
  );
}
