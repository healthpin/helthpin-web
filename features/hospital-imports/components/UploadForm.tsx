"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type DragEvent } from "react";

import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { UploadIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils/cn";

const MAX_BYTES = 5 * 1024 * 1024;

function problemWith(file: File): string | null {
  if (!/\.xlsx?$/i.test(file.name)) return "Choose an Excel file (.xlsx or .xls).";
  if (file.size > MAX_BYTES) return "The file is too large. The limit is 5 MB.";
  return null;
}

/** Choose or drop a workbook; it is checked right away and its preview opens. */
export function UploadForm({ base }: { base: string }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [isDragging, setDragging] = useState(false);
  const [isPending, startTransition] = useTransition();

  function upload(file: File | undefined) {
    if (!file || isPending) return;
    const problem = problemWith(file);
    setError(problem);
    if (problem) return;
    setFileName(file.name);
    startTransition(async () => {
      const body = new FormData();
      body.set("file", file);
      try {
        const response = await fetch("/api/hospital-imports", { method: "POST", body });
        const result = (await response.json()) as { id?: number; message?: string };
        if (response.ok && result.id) router.push(`${base}/${result.id}`);
        else setError(result.message ?? "The file could not be checked. Please try again.");
      } catch {
        // Also when the file was changed on disk after it was chosen.
        setError("The upload didn't go through. Check your connection, choose the file again and retry.");
      }
    });
  }

  function onDrop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    upload(event.dataTransfer.files[0]);
  }

  return (
    <div className="flex flex-col gap-3">
      {error && <Alert>{error}</Alert>}
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "flex flex-col items-center gap-3 rounded-xl border-2 border-dashed px-5 py-8 text-center transition-colors",
          isDragging ? "border-brand bg-brand-soft" : "border-line bg-surface-low",
        )}
      >
        <input
          ref={input}
          type="file"
          accept=".xlsx,.xls"
          aria-label="Excel file"
          className="sr-only"
          tabIndex={-1}
          onChange={(event) => {
            upload(event.target.files?.[0]);
            event.target.value = ""; // so the corrected file can be chosen again
          }}
        />
        <Button isLoading={isPending} leadingIcon={<UploadIcon width={18} height={18} />} onClick={() => input.current?.click()}>
          {isPending ? "Checking file…" : "Choose Excel file"}
        </Button>
        <p className="max-w-full break-words text-sm text-muted" aria-live="polite">
          {isPending ? fileName : "or drop it here. .xlsx or .xls, up to 500 hospitals."}
        </p>
      </div>
    </div>
  );
}
