import type { ComponentType } from "react";

import {
  BuildingIcon,
  CalendarIcon,
  ClockIcon,
  LockIcon,
  PrescriptionIcon,
  ShieldIcon,
  StethoscopeIcon,
  UsersIcon,
  type IconProps,
} from "@/components/ui/icons";

import type { DashboardStat, StatIcon } from "../types/stats";

const icons: Record<StatIcon, ComponentType<IconProps>> = {
  users: UsersIcon,
  doctors: StethoscopeIcon,
  appointments: CalendarIcon,
  prescriptions: PrescriptionIcon,
  hospitals: BuildingIcon,
  active: ShieldIcon,
  inactive: LockIcon,
  recent: ClockIcon,
};

const numberFormat = new Intl.NumberFormat("en-IN");

/** One headline number. Reusable for any future metric. */
export function StatCard({ stat }: { stat: DashboardStat }) {
  const Icon = icons[stat.icon];
  return (
    <div className="flex min-w-0 flex-col gap-4 p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted">{stat.label}</p>
        <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand ring-1 ring-brand/10">
          <Icon />
        </span>
      </div>
      <p className="text-3xl font-bold tracking-tight text-ink">
        {numberFormat.format(stat.value)}
      </p>
      {stat.trend && <p className="text-xs font-medium text-success">{stat.trend}</p>}
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-4 p-5 sm:p-6" aria-hidden="true">
      <div className="flex items-center justify-between">
        <div className="h-4 w-28 rounded bg-canvas" />
        <div className="size-10 rounded-xl bg-canvas" />
      </div>
      <div className="h-8 w-24 rounded bg-canvas" />
      <div className="h-3 w-32 rounded bg-canvas" />
    </div>
  );
}
