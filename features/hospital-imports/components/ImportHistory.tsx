import Link from "next/link";

import { cn } from "@/lib/utils/cn";
import { formatDate } from "@/lib/utils/format";

import type { ImportArea } from "../area";
import type { HospitalImport } from "../types/hospitalImport";

function StatusText({ batch }: { batch: HospitalImport }) {
  const isDone = batch.status === "completed";
  return (
    <span className={cn("whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold", isDone ? "bg-success-soft text-success" : "bg-warning-soft text-warning")}>
      {isDone ? "Completed" : `${batch.counts.valid} left to import`}
    </span>
  );
}

const failed = ({ counts }: HospitalImport) => counts.invalid + counts.failed;

export function ImportHistory({ imports, area }: { imports: HospitalImport[]; area: ImportArea }) {
  return (
    <>
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-surface-low text-xs font-semibold uppercase tracking-[0.08em] text-subtle">
              <th scope="col" className="px-5 py-3">File</th>
              {area.showUploader && <th scope="col" className="px-4 py-3">Uploaded by</th>}
              <th scope="col" className="px-4 py-3">Date</th>
              <th scope="col" className="px-4 py-3 text-right">Rows</th>
              <th scope="col" className="px-4 py-3 text-right">Created</th>
              <th scope="col" className="px-4 py-3 text-right">Failed</th>
              <th scope="col" className="px-4 py-3 text-right">Duplicates</th>
              <th scope="col" className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {imports.map((batch) => (
              <tr key={batch.id} className="hover:bg-brand-soft/50">
                <td className="max-w-80 truncate px-5 py-3">
                  <Link href={`${area.base}/${batch.id}`} className="font-medium text-ink hover:text-brand hover:underline">{batch.file_name}</Link>
                </td>
                {area.showUploader && <td className="px-4 py-3 text-muted">{batch.is_mine ? "You" : batch.uploaded_by}</td>}
                <td className="whitespace-nowrap px-4 py-3 text-muted">{formatDate(batch.created_at)}</td>
                {[batch.total, batch.counts.imported, failed(batch), batch.counts.duplicate].map((value, index) => (
                  <td key={index} className="px-4 py-3 text-right tabular-nums text-muted">{value}</td>
                ))}
                <td className="px-4 py-3"><StatusText batch={batch} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-line lg:hidden">
        {imports.map((batch) => (
          <li key={batch.id}>
            <Link href={`${area.base}/${batch.id}`} className="block space-y-1 px-4 py-4 hover:bg-brand-soft/50">
              <span className="flex items-start justify-between gap-3">
                <span className="min-w-0 break-words font-medium text-ink">{batch.file_name}</span>
                <StatusText batch={batch} />
              </span>
              <span className="block text-sm text-muted">
                {batch.counts.imported} created, {failed(batch)} failed, {batch.counts.duplicate} duplicates
              </span>
              <span className="block text-xs text-subtle">
                {formatDate(batch.created_at)}{area.showUploader && ` · ${batch.is_mine ? "You" : batch.uploaded_by}`}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
