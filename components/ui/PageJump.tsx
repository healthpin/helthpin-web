"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";

/** "Page [3] of 1,781": type a number and press Enter. */
export function PageJump({ page, totalPages }: { page: number; totalPages: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [value, setValue] = useState(String(page));

  function go(event: FormEvent) {
    event.preventDefault();
    const target = Math.min(Math.max(1, Math.floor(Number(value)) || page), totalPages);
    const next = new URLSearchParams(params.toString());
    next.set("page", String(target));
    setValue(String(target));
    router.push(`${pathname}?${next}`);
  }

  return (
    <form onSubmit={go} className="flex items-center gap-2 text-sm text-muted">
      <label className="flex items-center gap-2">
        Page
        <input
          inputMode="numeric"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className="h-9 w-16 rounded-lg border border-line bg-surface px-2 text-center text-ink outline-none focus:border-brand focus:ring-4 focus:ring-brand/15"
        />
      </label>
      of {totalPages.toLocaleString("en-IN")}
    </form>
  );
}
