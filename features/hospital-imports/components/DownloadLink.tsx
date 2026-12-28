import type { ReactNode } from "react";

import { DownloadIcon } from "@/components/ui/icons";

/** A file download styled as a secondary button. A plain link: next/link would prefetch the file. */
export function DownloadLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      download
      className="inline-flex h-10 items-center justify-center gap-2 rounded-[10px] border border-line bg-surface px-4 text-ink transition-colors hover:border-brand/30 hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <DownloadIcon width={18} height={18} />
      {children}
    </a>
  );
}
