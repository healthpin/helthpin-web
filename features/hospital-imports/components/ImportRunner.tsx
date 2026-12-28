"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { toast } from "@/components/ui/toast";

import { runImportAction } from "../actions/importActions";
import type { HospitalImport } from "../types/hospitalImport";

const hospitals = (count: number) => `${count} ${count === 1 ? "hospital" : "hospitals"}`;

/** Confirms an import (or continues an interrupted one) and shows its progress. */
export function ImportRunner({ batch: initial }: { batch: HospitalImport }) {
  const router = useRouter();
  const [batch, setBatch] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [isRunning, startTransition] = useTransition();

  // Rows that were waiting when this page opened, however each one turns out.
  const toDo = initial.counts.valid;
  const done = toDo - batch.counts.valid;
  const isResume = batch.status === "importing";

  function run() {
    setError(null);
    startTransition(async () => {
      try {
        for (;;) {
          const result = await runImportAction(batch.id);
          if ("error" in result) return setError(result.error);
          setBatch(result.batch);
          if (result.batch.status === "completed") {
            toast.success(`${hospitals(result.batch.counts.imported)} imported.`);
            return router.refresh();
          }
        }
      } catch {
        setError("The import was interrupted. Hospitals created so far are saved; continue to import the rest.");
      }
    });
  }

  if (toDo === 0 && !isResume) {
    return <Alert>No hospital in this file can be imported. Fix the problems below in Excel and upload the file again.</Alert>;
  }

  return (
    <Card className="flex flex-col gap-4 p-5 sm:p-6">
      {error && <Alert>{error}</Alert>}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-2xl">
          <h3 className="text-base font-semibold text-ink">
            {isRunning ? `Importing ${done} of ${toDo}` : isResume ? `${hospitals(batch.counts.valid)} still to import` : `Import ${hospitals(toDo)}`}
          </h3>
          <p className="mt-1 text-sm leading-6 text-muted">
            {isRunning
              ? "Keep this page open. If it closes, you can continue from the import history."
              : "Each hospital gets a login: its email, with its phone number (digits only) as the initial password. It must set a new password the first time it signs in. Invalid and duplicate rows are skipped."}
          </p>
        </div>
        <Button className="shrink-0" onClick={run} isLoading={isRunning}>
          {isRunning ? "Importing…" : isResume ? "Continue import" : `Import ${hospitals(toDo)}`}
        </Button>
      </div>
      {isRunning && (
        <div
          role="progressbar"
          aria-label="Import progress"
          aria-valuemin={0}
          aria-valuemax={toDo}
          aria-valuenow={done}
          className="h-2 overflow-hidden rounded-full bg-surface-high"
        >
          <div className="h-full rounded-full bg-brand transition-[width] duration-500" style={{ width: `${(done / toDo) * 100}%` }} />
        </div>
      )}
    </Card>
  );
}
