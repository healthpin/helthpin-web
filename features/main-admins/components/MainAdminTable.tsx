import Link from "next/link";

import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatDate } from "@/lib/utils/format";

import type { MainAdmin } from "../types/mainAdmin";

/** Table on wide screens, stacked rows on phones. Each row opens the admin. */
export function MainAdminTable({ admins }: { admins: MainAdmin[] }) {
  return (
    <>
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-surface-low text-xs font-semibold uppercase tracking-[0.08em] text-subtle">
              <th scope="col" className="px-5 py-3">Admin</th>
              <th scope="col" className="px-4 py-3">Mobile</th>
              <th scope="col" className="px-4 py-3">Hospitals</th>
              <th scope="col" className="px-4 py-3">Status</th>
              <th scope="col" className="px-4 py-3">Last sign-in</th>
              <th scope="col" className="px-4 py-3">Created</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {admins.map((admin) => (
              <tr key={admin.id} className="group transition-colors hover:bg-brand-soft/50">
                <td className="max-w-80 px-5 py-3">
                  <Link href={`/manage-admins/${admin.id}`} className="font-medium text-ink group-hover:text-brand hover:underline">
                    {admin.name}
                  </Link>
                  <p className="truncate text-xs text-subtle">{admin.email}</p>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-muted">{admin.mobile_number}</td>
                <td className="px-4 py-3 text-muted">
                  {admin.hospital_count} ({admin.active_hospital_count} active)
                </td>
                <td className="px-4 py-3"><StatusBadge active={admin.is_active} /></td>
                <td className="whitespace-nowrap px-4 py-3 text-muted">{admin.last_login ? formatDate(admin.last_login) : "Never"}</td>
                <td className="whitespace-nowrap px-4 py-3 text-muted">{formatDate(admin.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-line lg:hidden">
        {admins.map((admin) => (
          <li key={admin.id}>
            <Link href={`/manage-admins/${admin.id}`} className="flex items-start justify-between gap-3 px-4 py-4 hover:bg-brand-soft/50">
              <span className="min-w-0">
                <span className="block font-medium text-ink">{admin.name}</span>
                <span className="mt-0.5 block truncate text-sm text-muted">{admin.email}</span>
                <span className="mt-1 block text-xs text-subtle">
                  {admin.hospital_count} {admin.hospital_count === 1 ? "hospital" : "hospitals"} · {admin.mobile_number}
                </span>
              </span>
              <StatusBadge active={admin.is_active} />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
