import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

/** A link that looks like Button (md), which renders at the inherited font size. */
export function ButtonLink({ href, variant = "primary", children }: { href: string; variant?: "primary" | "secondary"; children: ReactNode }) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-[10px] px-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
        variant === "primary"
          ? "bg-brand text-white hover:bg-brand-hover"
          : "border border-line bg-surface text-ink hover:border-brand/30 hover:bg-brand-soft",
      )}
    >
      {children}
    </Link>
  );
}
