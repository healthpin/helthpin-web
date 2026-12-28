import type { ReactNode } from "react";

/** One label and value inside a <dl>. */
export function DetailItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-subtle">{label}</dt>
      <dd className="mt-1 whitespace-pre-line break-words text-sm text-ink">
        {children || <span className="text-subtle">Not provided</span>}
      </dd>
    </div>
  );
}
