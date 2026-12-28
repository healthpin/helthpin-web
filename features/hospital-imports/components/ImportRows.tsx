import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

import type { ImportArea } from "../area";
import type { HospitalImportRow, ImportField, RowStatus } from "../types/hospitalImport";

const STATUS: Record<RowStatus, { label: string; className: string }> = {
  valid: { label: "Ready", className: "bg-success-soft text-success" },
  imported: { label: "Imported", className: "bg-success-soft text-success" },
  invalid: { label: "Invalid", className: "bg-danger-soft text-danger" },
  failed: { label: "Failed", className: "bg-danger-soft text-danger" },
  duplicate: { label: "Duplicate", className: "bg-warning-soft text-warning" },
};

function RowStatusBadge({ status }: { status: RowStatus }) {
  const { label, className } = STATUS[status];
  return <span className={cn("inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold", className)}>{label}</span>;
}

/** A cell's value, marked when it is what's wrong with the row. */
function Value({ row, field }: { row: HospitalImportRow; field: ImportField }) {
  const value = row.data[field];
  if (!row.errors.some((error) => error.field === field)) return value || <span className="text-subtle">—</span>;
  return <span className="rounded bg-danger-soft px-1 font-medium text-danger">{value || "Missing"}</span>;
}

function Problems({ row }: { row: HospitalImportRow }) {
  if (row.errors.length === 0) return null;
  return (
    <ul className="space-y-0.5 text-sm leading-5 text-danger">
      {row.errors.map((error, index) => (
        <li key={index}>{error.message}</li>
      ))}
    </ul>
  );
}

const DETAILS: { label: string; field: ImportField }[] = [
  { label: "Category", field: "hospital_category" },
  { label: "Phone", field: "phone" },
  { label: "Email", field: "email" },
  { label: "Address", field: "address" },
  { label: "State", field: "state" },
  { label: "District", field: "district" },
  { label: "City", field: "city" },
  { label: "PIN code", field: "pincode" },
  { label: "Latitude", field: "latitude" },
  { label: "Longitude", field: "longitude" },
];

/** Uploaded rows: a table that scrolls sideways on wide screens, cards on phones. */
export function ImportRows({ rows, hospitalHref }: { rows: HospitalImportRow[]; hospitalHref: ImportArea["hospitalHref"] }) {
  const name = (row: HospitalImportRow): ReactNode => {
    const href = hospitalHref(row);
    const value = <Value row={row} field="hospital_name" />;
    return href ? <Link href={href} className="hover:text-brand hover:underline">{value}</Link> : value;
  };

  return (
    <>
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="whitespace-nowrap border-b border-line bg-surface-low text-xs font-semibold uppercase tracking-[0.08em] text-subtle">
              <th scope="col" className="px-5 py-3">Row</th>
              <th scope="col" className="px-4 py-3">Result</th>
              <th scope="col" className="px-4 py-3">Hospital name</th>
              {DETAILS.map(({ label }) => (
                <th key={label} scope="col" className="px-4 py-3">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr key={row.row_number} className="align-top">
                <td className="px-5 py-3 text-subtle">{row.row_number}</td>
                <td className="min-w-64 px-4 py-3">
                  <RowStatusBadge status={row.status} />
                  {row.errors.length > 0 && <div className="mt-1.5"><Problems row={row} /></div>}
                </td>
                <td className="min-w-48 px-4 py-3 font-medium text-ink">{name(row)}</td>
                {DETAILS.map(({ field }) => (
                  <td key={field} className={cn("px-4 py-3 text-muted", field === "address" ? "min-w-56" : "whitespace-nowrap")}>
                    <Value row={row} field={field} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-line lg:hidden">
        {rows.map((row) => (
          <li key={row.row_number} className="space-y-3 px-4 py-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="break-words font-medium text-ink">{name(row)}</p>
                <p className="text-xs text-subtle">Row {row.row_number}</p>
              </div>
              <RowStatusBadge status={row.status} />
            </div>
            <Problems row={row} />
            <dl className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-3 gap-y-1 text-sm">
              {DETAILS.map(({ label, field }) => (
                <div key={field} className="contents">
                  <dt className="text-subtle">{label}</dt>
                  <dd className="break-words text-muted"><Value row={row} field={field} /></dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}
