import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { BuildingIcon, PlusIcon } from "@/components/ui/icons";
import { StatCard } from "@/features/dashboard/components/StatCard";
import { StatGrid } from "@/features/dashboard/components/StatGrid";
import type { DashboardStat } from "@/features/dashboard/types/stats";
import { getDashboard } from "@/features/managed-hospitals/api/managedHospitalsApi";
import { HospitalTable, managedHospitalHref } from "@/features/managed-hospitals/components/HospitalTable";
import { withMainAdminToken } from "@/lib/auth/mainAdminRequest";
import { requireMainAdmin } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Dashboard" };

const HOSPITALS = "/main-admin/hospitals";

export default async function MainAdminDashboardPage() {
  const admin = await requireMainAdmin();
  const { totals, by_category, by_state, recent } = await withMainAdminToken(getDashboard);
  const stats: DashboardStat[] = [
    { id: "total", label: "Total hospitals", value: totals.total, icon: "hospitals" },
    { id: "active", label: "Active hospitals", value: totals.active, icon: "active" },
    { id: "inactive", label: "Inactive hospitals", value: totals.inactive, icon: "inactive" },
    { id: "no-login", label: "No login yet", value: totals.without_login, icon: "users" },
    { id: "recent", label: "Added in last 30 days", value: totals.added_last_30_days, icon: "recent" },
  ];

  return (
    <>
      <PageHeader
        title="Overview"
        description={`Welcome back, ${admin.name}.`}
        actions={<AddHospitalLink />}
      />
      <StatGrid columns={5}>
        {stats.map((stat) => (
          <StatCard key={stat.id} stat={stat} />
        ))}
      </StatGrid>

      <Card className="mt-6 overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h3 className="text-base font-semibold text-ink">Recently added hospitals</h3>
          {recent.length > 0 && (
            <Link href={HOSPITALS} className="text-sm font-medium text-brand hover:underline">
              View all
            </Link>
          )}
        </div>
        {recent.length > 0 ? (
          <HospitalTable hospitals={recent} hrefFor={managedHospitalHref} />
        ) : (
          <EmptyState
            icon={BuildingIcon}
            title="No hospitals yet"
            description="Add your first hospital to start managing it here."
            action={<AddHospitalLink />}
          />
        )}
      </Card>

      {totals.total > 0 && (
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <Breakdown title="Hospitals by type" rows={by_category} total={totals.total} />
          <Breakdown title="Hospitals by state" rows={by_state} total={totals.total} />
        </div>
      )}
    </>
  );
}

function AddHospitalLink() {
  return (
    <ButtonLink href={`${HOSPITALS}/new`}>
      <PlusIcon width={18} height={18} />
      Add hospital
    </ButtonLink>
  );
}

function Breakdown({ title, rows, total }: { title: string; rows: { label: string; count: number }[]; total: number }) {
  return (
    <Card className="p-5 sm:p-6">
      <h3 className="text-base font-semibold text-ink">{title}</h3>
      <ul className="mt-4 space-y-3">
        {rows.map((row) => (
          <li key={row.label}>
            <div className="flex justify-between gap-3 text-sm">
              <span className="text-muted">{row.label}</span>
              <span className="font-semibold tabular-nums text-ink">{row.count}</span>
            </div>
            <div aria-hidden="true" className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-high">
              <div className="h-full rounded-full bg-brand" style={{ width: `${(row.count / total) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
