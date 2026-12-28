import type { ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

/** Responsive grid for StatCards: 1 column on phones up to `columns` on desktops. */
export function StatGrid({ children, columns = 4 }: { children: ReactNode; columns?: 4 | 5 }) {
  return <div className={cn("grid overflow-hidden rounded-2xl border border-line bg-surface divide-y divide-line sm:grid-cols-2 sm:divide-x sm:divide-y-0", columns === 5 ? "xl:grid-cols-5" : "xl:grid-cols-4")}>{children}</div>;
}
