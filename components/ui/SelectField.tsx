import { useId, type SelectHTMLAttributes } from "react";

import { cn } from "@/lib/utils/cn";

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  placeholder: string;
  options: readonly string[];
}

/** Labelled select that looks like TextField. */
export function SelectField({ label, error, placeholder, options, defaultValue = "", ...props }: SelectFieldProps) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      <select
        // Remounted when its saved value changes: a form reset after a failed
        // submit would otherwise bring back the first option.
        key={String(defaultValue)}
        id={id}
        defaultValue={defaultValue}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(
          "h-12 w-full rounded-xl border bg-surface px-3 text-[15px] text-ink outline-none focus:ring-4",
          error ? "border-danger focus:border-danger focus:ring-danger/15" : "border-line focus:border-brand focus:ring-brand/15",
        )}
        {...props}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {error && (
        <p id={`${id}-error`} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
