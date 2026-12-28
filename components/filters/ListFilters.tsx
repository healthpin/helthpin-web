"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

import { SearchIcon } from "@/components/ui/icons";
import { Spinner } from "@/components/ui/Spinner";
import { cn } from "@/lib/utils/cn";

const inputClass =
  "h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none placeholder:text-subtle focus:border-brand focus:ring-4 focus:ring-brand/15 disabled:text-subtle";

export interface SelectFilter {
  /** Query parameter, e.g. "status". */
  name: string;
  /** Option that clears the filter, e.g. "All statuses". */
  allLabel: string;
  options: { value: string; label: string }[];
  /** A filter that depends on this one and is cleared when it changes. */
  resets?: string;
  disabled?: boolean;
}

export interface TextFilter {
  name: string;
  label: string;
}

/** Search box, other text filters and dropdowns for a list. State lives in the URL; the page renders the results. */
export function ListFilters({ searchLabel, texts = [], selects }: { searchLabel: string; texts?: TextFilter[]; selects: SelectFilter[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [clearCount, setClearCount] = useState(0);
  const [isClearing, startClearing] = useTransition();
  // The query last asked for, so quick changes to two filters are both kept
  // even while the first is still loading.
  const latest = useRef(params.toString());
  useEffect(() => {
    latest.current = params.toString();
  }, [params]);

  function change(edit: (next: URLSearchParams) => void, start = startTransition) {
    const next = new URLSearchParams(latest.current);
    edit(next);
    next.delete("page"); // any new filter starts at page 1
    const qs = next.toString();
    latest.current = qs;
    start(() => router.replace(qs ? `${pathname}?${qs}` : pathname));
  }

  function apply(name: string, value: string, resets?: string) {
    change((next) => {
      if (value) next.set(name, value);
      else next.delete(name);
      if (resets) next.delete(resets);
    });
  }

  const names = ["search", ...texts.map(({ name }) => name), ...selects.map(({ name }) => name)];
  // Right after "Clear filters" the URL still has the old values.
  const typedValue = (name: string) => (isClearing ? "" : (params.get(name) ?? ""));
  const hasFilters = names.some((name) => params.get(name));

  return (
    <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center">
      <div className="relative md:min-w-56 md:flex-1">
        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-subtle" width={18} height={18} />
        <TypedFilter
          key={`search-${clearCount}`}
          label={searchLabel}
          current={typedValue("search")}
          onApply={(value) => apply("search", value)}
          className="pl-10"
        />
        {(isPending || isClearing) && <Spinner className="absolute right-3 top-3 size-4 text-brand" />}
      </div>
      {texts.map(({ name, label }) => (
        <TypedFilter
          key={`${name}-${clearCount}`}
          label={label}
          current={typedValue(name)}
          onApply={(value) => apply(name, value)}
          className="md:w-44"
        />
      ))}
      {selects.map(({ name, allLabel, options, resets, disabled }) => (
        <select
          key={name}
          value={params.get(name) ?? ""}
          onChange={(event) => apply(name, event.target.value, resets)}
          disabled={disabled}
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
            setClearCount((count) => count + 1);
            change((next) => names.forEach((name) => next.delete(name)), startClearing);
          }}
          className="cursor-pointer self-start whitespace-nowrap text-sm font-medium text-brand hover:underline md:self-center"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}

/** A text box that applies its value when typing pauses. */
function TypedFilter({ label, current, onApply, className }: { label: string; current: string; onApply: (value: string) => void; className: string }) {
  const [text, setText] = useState(current);

  useEffect(() => {
    const typed = text.trim();
    if (typed === current) return;
    const timer = setTimeout(() => onApply(typed), 350);
    return () => clearTimeout(timer);
    // Re-run only when the text changes; onApply always builds on the latest query.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return (
    <input
      type="search"
      value={text}
      onChange={(event) => setText(event.target.value)}
      placeholder={label}
      aria-label={label}
      className={cn(inputClass, className)}
    />
  );
}
