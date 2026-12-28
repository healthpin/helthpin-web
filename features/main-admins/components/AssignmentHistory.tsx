import Link from "next/link";

import { formatDate } from "@/lib/utils/format";

import type { AssignmentEntry } from "../types/mainAdmin";

const by = (name: string | null) => (name ? ` by ${name}` : "");

/** Every hospital this Main Admin has or had, latest change first. */
export function AssignmentHistory({ entries }: { entries: AssignmentEntry[] }) {
  return (
    <ul className="divide-y divide-line">
      {entries.map((entry) => (
        <li key={entry.id} className="flex flex-col gap-1 px-5 py-4 text-sm sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          <Link href={`/dashboard/hospital-directory/${entry.hospital_directory_id}`} className="font-medium text-ink hover:text-brand hover:underline">
            {entry.hospital_name}
          </Link>
          <div className="shrink-0 break-words text-muted sm:text-right">
            <p>Assigned {formatDate(entry.assigned_at)}{by(entry.assigned_by)}</p>
            <p className={entry.removed_at ? undefined : "font-medium text-success"}>
              {entry.removed_at ? `Removed ${formatDate(entry.removed_at)}${by(entry.removed_by)}` : "Current"}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
