"use client";

import { useEffect, useId, useState } from "react";

import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";

import { searchDirectoryAction } from "../actions/hospitalActions";
import type { DirectoryMatch } from "../types/hospital";

const place = (hospital: DirectoryMatch) =>
  [hospital.location, hospital.district, hospital.state].filter(Boolean).join(", ") || "Location not provided";

/** Finds an existing directory hospital; submits its id as hospital_directory_id. */
export function DirectoryPicker({ initial, error, disabled }: { initial?: DirectoryMatch; error?: string; disabled?: boolean }) {
  const [selected, setSelected] = useState<DirectoryMatch | null>(initial ?? null);
  const [search, setSearch] = useState("");
  // Results remember their search, so a slow older answer is never shown.
  const [found, setFound] = useState<{ term: string; rows: DirectoryMatch[]; failed?: boolean } | null>(null);
  const statusId = useId();
  const term = search.trim();

  useEffect(() => {
    if (term.length < 2) return;
    let current = true;
    const timer = setTimeout(async () => {
      try {
        const rows = await searchDirectoryAction(term);
        if (current) setFound({ term, rows });
      } catch {
        if (current) setFound({ term, rows: [], failed: true });
      }
    }, 350);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [term]);

  if (selected) {
    return (
      <div>
        <input type="hidden" name="hospital_directory_id" value={selected.id} />
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface-low p-4">
          <div className="min-w-0">
            <p className="font-medium text-ink">{selected.hospital_name}</p>
            <p className="text-sm text-muted">{place(selected)}</p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => setSelected(null)} disabled={disabled}>
            Change
          </Button>
        </div>
        {error && <p role="alert" className="mt-1.5 text-sm text-danger">{error}</p>}
        <p className="mt-2 text-sm text-muted">Its directory details are used as they are. You can edit them after adding it.</p>
      </div>
    );
  }

  const results = term.length >= 2 && found?.term === term ? found : null;
  const status =
    term.length < 2 ? "Type at least 2 letters."
    : !results ? "Searching…"
    : results.failed ? "The search didn't work. Please try again."
    : results.rows.length === 0 ? "No match. Enter it as a new hospital instead."
    : `${results.rows.length} ${results.rows.length === 1 ? "match" : "matches"}. Select one.`;

  return (
    <div>
      <TextField
        label="Search the hospital directory"
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
        placeholder="Hospital name, district or pincode"
        aria-controls={statusId}
        error={error}
        disabled={disabled}
      />
      <p id={statusId} role="status" className="mt-2 text-sm text-muted">{status}</p>
      {results && results.rows.length > 0 && (
        <ul className="mt-2 divide-y divide-line overflow-hidden rounded-xl border border-line">
          {results.rows.map((hospital) => (
            <li key={hospital.id}>
              <button
                type="button"
                onClick={() => setSelected(hospital)}
                className="w-full cursor-pointer px-4 py-3 text-left hover:bg-brand-soft focus-visible:bg-brand-soft"
              >
                <span className="block text-sm font-medium text-ink">{hospital.hospital_name}</span>
                <span className="block text-xs text-muted">{place(hospital)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
