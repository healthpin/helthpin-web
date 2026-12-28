"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

import { SearchIcon } from "@/components/ui/icons";
import { Spinner } from "@/components/ui/Spinner";

const inputClass =
  "h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none placeholder:text-subtle focus:border-brand focus:ring-4 focus:ring-brand/15";

export interface SelectFilter {
  /** Query parameter, e.g. "status". */
  name: string;
  /** Option that clears the filter, e.g. "All statuses". */
  allLabel: string;
  options: { value: string; label: string }[];
}

/** Search box and dropdowns for a list. State lives in the URL; the page renders the results. */
export function ListFilters({ searchLabel, selects }: { searchLabel: string; selects: SelectFilter[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState(params.get("search") ?? "");

  function apply(name: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(name, value);
    else next.delete(name);
    next.delete("page"); // any new filter starts at page 1
    const qs = next.toString();
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname));
  }

  // Wait until typing pauses.
  useEffect(() => {
    const typed = search.trim();
    if (typed === (params.get("search") ?? "")) return;
    const timer = setTimeout(() => apply("search", typed), 350);
    return () => clearTimeout(timer);
    // apply() reads the latest params; re-run only when the text changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const hasFilters = Boolean(search) || selects.some(({ name }) => params.get(name));

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center">
      <div className="relative md:flex-1">
        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-subtle" width={18} height={18} />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={searchLabel}
          aria-label={searchLabel}
          className={`${inputClass} pl-10`}
        />
        {isPending && <Spinner className="absolute right-3 top-3 size-4 text-brand" />}
      </div>
      {selects.map(({ name, allLabel, options }) => (
        <select
          key={name}
          value={params.get(name) ?? ""}
          onChange={(event) => apply(name, event.target.value)}
          aria-label={allLabel}
          className={`${inputClass} md:w-44`}
        >
          <option value="">{allLabel}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ))}
      {hasFilters && (
        <button
          type="button"
          onClick={() => {
            setSearch("");
            startTransition(() => router.replace(pathname));
          }}
          className="cursor-pointer self-start whitespace-nowrap text-sm font-medium text-brand hover:underline md:self-center"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}
