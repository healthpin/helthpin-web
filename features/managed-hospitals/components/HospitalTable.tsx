import Link from "next/link";

import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatDate } from "@/lib/utils/format";

import type { HospitalRow } from "../types/hospital";

const place = (hospital: HospitalRow) => [hospital.district, hospital.state].filter(Boolean).join(", ") || "—";

/** A Main Admin's page for a hospital, with or without a login account. */
export const managedHospitalHref = (hospital: HospitalRow) =>
  hospital.id ? `/main-admin/hospitals/${hospital.id}` : `/main-admin/hospitals/directory/${hospital.hospital_directory_id}`;

/** Table on wide screens, stacked rows on phones. Each row opens the details. */
export function HospitalTable({ hospitals, hrefFor }: { hospitals: HospitalRow[]; hrefFor: (hospital: HospitalRow) => string }) {
  return (
    <>
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-surface-low text-xs font-semibold uppercase tracking-[0.08em] text-subtle">
              <th scope="col" className="px-5 py-3">Hospital</th>
              <th scope="col" className="px-4 py-3">Type</th>
              <th scope="col" className="px-4 py-3">Location</th>
              <th scope="col" className="px-4 py-3">Contact</th>
              <th scope="col" className="px-4 py-3">Status</th>
              <th scope="col" className="px-4 py-3">Added</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {hospitals.map((hospital) => (
              <tr key={hospital.hospital_directory_id} className="group transition-colors hover:bg-brand-soft/50">
                <td className="max-w-80 px-5 py-3">
                  <Link href={hrefFor(hospital)} className="font-medium text-ink group-hover:text-brand hover:underline">
                    {hospital.name}
                  </Link>
                  <p className="truncate text-xs text-subtle">{hospital.email}</p>
                </td>
                <td className="px-4 py-3 text-muted">{hospital.category}</td>
                <td className="px-4 py-3 text-muted">{place(hospital)}</td>
                <td className="max-w-44 truncate px-4 py-3 text-muted">{hospital.mobile_number || "—"}</td>
                <td className="px-4 py-3"><StatusBadge active={hospital.is_active} /></td>
                <td className="whitespace-nowrap px-4 py-3 text-muted">{formatDate(hospital.assigned_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-line lg:hidden">
        {hospitals.map((hospital) => (
          <li key={hospital.hospital_directory_id}>
            <Link href={hrefFor(hospital)} className="flex items-start justify-between gap-3 px-4 py-4 hover:bg-brand-soft/50">
              <span className="min-w-0">
                <span className="block font-medium text-ink">{hospital.name}</span>
                <span className="mt-0.5 block text-sm text-muted">{place(hospital)}</span>
                <span className="mt-1 block text-xs text-subtle">{hospital.category} · Added {formatDate(hospital.assigned_at)}</span>
              </span>
              <StatusBadge active={hospital.is_active} />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
