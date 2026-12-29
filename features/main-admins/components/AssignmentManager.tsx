"use client";

import Link from "next/link";
import { useCallback, useState, useTransition } from "react";

import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { toast } from "@/components/ui/toast";
import type { ActionResult } from "@/lib/forms";
import { cn } from "@/lib/utils/cn";

import { assignHospitalsAction, removeHospitalsAction, selectAllAction } from "../actions/assignmentActions";
import type { AssignableHospital, AssignmentQuery, HospitalChoice } from "../types/mainAdmin";

interface AdminOption {
  id: number;
  name: string;
}

type Task = { kind: "assign" | "move" | "remove"; hospitals: HospitalChoice[] };

/** Django's limit for one selection (MAX_SELECTION); every state fits in. */
const MAX_SELECTION = 10_000;

const number = (value: number) => value.toLocaleString("en-IN");
const countOf = (list: unknown[]) => `${number(list.length)} ${list.length === 1 ? "hospital" : "hospitals"}`;
const toChoice = (hospital: AssignableHospital): HospitalChoice => ({
  id: hospital.hospital_directory_id,
  name: hospital.name,
  managed_by_id: hospital.managed_by?.id ?? null,
});

/**
 * Pick hospitals and assign them to `admin`, or take them away. The selection
 * survives paging and filtering, because the page stays mounted.
 */
export function AssignmentManager({
  admin,
  otherAdmins,
  hospitals,
  totalCount,
  query,
}: {
  admin: AdminOption;
  /** Active Main Admins that hospitals can be moved to. */
  otherAdmins: AdminOption[];
  /** The current page. */
  hospitals: AssignableHospital[];
  /** Hospitals matching `query` on all pages. */
  totalCount: number;
  query: AssignmentQuery;
}) {
  const [selected, setSelected] = useState<ReadonlyMap<number, HospitalChoice>>(new Map());
  const [task, setTask] = useState<Task | null>(null);
  const [isSelecting, startSelecting] = useTransition();
  const closeDialog = useCallback(() => setTask(null), []);

  const chosen = [...selected.values()];
  const assigned = chosen.filter((hospital) => hospital.managed_by_id === admin.id);
  const assignable = chosen.filter((hospital) => hospital.managed_by_id !== admin.id);
  const selectable = hospitals.filter((hospital) => !hospital.is_main_admin);
  const isPageSelected = selectable.length > 0 && selectable.every((hospital) => selected.has(hospital.hospital_directory_id));

  function setChecked(list: HospitalChoice[], checked: boolean) {
    setSelected((previous) => {
      const next = new Map(previous);
      for (const hospital of list) {
        if (checked) next.set(hospital.id, hospital);
        else next.delete(hospital.id);
      }
      return next;
    });
  }

  function selectAll() {
    startSelecting(async () => {
      try {
        setChecked(await selectAllAction(admin.id, query), true);
      } catch {
        toast.error("The hospitals could not be selected. Please try again.");
      }
    });
  }

  const checkbox = (hospital: AssignableHospital) => (
    <input
      type="checkbox"
      className="size-4 cursor-pointer accent-brand disabled:cursor-not-allowed"
      aria-label={`Select ${hospital.name}`}
      disabled={hospital.is_main_admin}
      title={hospital.is_main_admin ? "Set as Main Admin, so it always manages itself" : undefined}
      checked={selected.has(hospital.hospital_directory_id)}
      onChange={(event) => setChecked([toChoice(hospital)], event.target.checked)}
    />
  );
  const nameLink = (hospital: AssignableHospital) => (
    <Link href={`/dashboard/hospital-directory/${hospital.hospital_directory_id}`} className="font-medium text-ink hover:text-brand hover:underline">
      {hospital.name}
    </Link>
  );
  const manager = ({ managed_by: current }: AssignableHospital) =>
    current ? <span className={cn(current.id === admin.id && "font-semibold text-brand")}>{current.name}</span> : <span className="text-subtle">Not assigned</span>;
  const removeButton = (hospital: AssignableHospital) =>
    hospital.managed_by?.id === admin.id && !hospital.is_main_admin && (
      <button
        type="button"
        onClick={() => setTask({ kind: "remove", hospitals: [toChoice(hospital)] })}
        className="cursor-pointer text-sm font-semibold text-danger hover:underline"
      >
        Remove<span className="sr-only"> {hospital.name}</span>
      </button>
    );
  const place = (hospital: AssignableHospital) => [hospital.city, hospital.district, hospital.state, hospital.pincode].filter(Boolean).join(", ") || "—";

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-line px-5 py-3 text-sm">
        <label className="flex cursor-pointer items-center gap-2.5 text-muted">
          <input
            type="checkbox"
            className="size-4 cursor-pointer accent-brand"
            checked={isPageSelected}
            onChange={(event) => setChecked(selectable.map(toChoice), event.target.checked)}
          />
          This page
        </label>
        {totalCount <= MAX_SELECTION ? (
          <button type="button" onClick={selectAll} disabled={isSelecting} className="cursor-pointer font-semibold text-brand hover:underline disabled:opacity-60">
            {isSelecting ? "Selecting…" : `Select all ${number(totalCount)}`}
          </button>
        ) : (
          <span className="text-muted">Filter to {number(MAX_SELECTION)} or fewer to select all</span>
        )}
        <button
          type="button"
          onClick={() => setSelected(new Map())}
          disabled={chosen.length === 0}
          className="cursor-pointer font-semibold text-brand hover:underline disabled:cursor-default disabled:text-subtle disabled:no-underline"
        >
          Clear selection
        </button>
        <p className="text-muted sm:ml-auto">{number(totalCount)} {totalCount === 1 ? "hospital" : "hospitals"}</p>
      </div>

      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-surface-low text-xs font-semibold uppercase tracking-[0.08em] text-subtle">
              <th scope="col" className="w-12 px-5 py-3"><span className="sr-only">Select</span></th>
              <th scope="col" className="px-4 py-3">Hospital</th>
              <th scope="col" className="px-4 py-3">Category</th>
              <th scope="col" className="px-4 py-3">Location</th>
              <th scope="col" className="px-4 py-3">Main Admin</th>
              <th scope="col" className="px-4 py-3">Status</th>
              <th scope="col" className="px-4 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {hospitals.map((hospital) => (
              <tr key={hospital.hospital_directory_id} className={cn("transition-colors", selected.has(hospital.hospital_directory_id) ? "bg-brand-soft/60" : "hover:bg-brand-soft/30")}>
                <td className="px-5 py-3">{checkbox(hospital)}</td>
                <td className="max-w-80 px-4 py-3">
                  {nameLink(hospital)}
                  <p className="truncate text-xs text-subtle">{hospital.email}</p>
                </td>
                <td className="px-4 py-3 text-muted">{hospital.category || "—"}</td>
                <td className="px-4 py-3 text-muted">{place(hospital)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-muted">{manager(hospital)}</td>
                <td className="px-4 py-3"><StatusBadge active={hospital.is_active} /></td>
                <td className="px-4 py-3 text-right">{removeButton(hospital)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-line lg:hidden">
        {hospitals.map((hospital) => (
          <li key={hospital.hospital_directory_id} className={cn("flex items-start gap-3 px-4 py-4", selected.has(hospital.hospital_directory_id) && "bg-brand-soft/60")}>
            <span className="pt-0.5">{checkbox(hospital)}</span>
            <div className="min-w-0 flex-1 text-sm">
              {nameLink(hospital)}
              <p className="mt-0.5 text-muted">{[hospital.category, place(hospital)].filter(Boolean).join(", ")}</p>
              <p className="mt-0.5 text-muted">Main Admin: {manager(hospital)}</p>
              <div className="mt-1">{removeButton(hospital)}</div>
            </div>
            <StatusBadge active={hospital.is_active} />
          </li>
        ))}
      </ul>

      {chosen.length > 0 && (
        <div className="sticky bottom-0 z-10 flex flex-col gap-3 border-t border-line bg-surface px-5 py-4 shadow-float sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-semibold text-ink" aria-live="polite">{countOf(chosen)} selected</p>
          <div className="flex flex-wrap gap-2">
            {assigned.length > 0 && (
              <>
                <Button variant="danger" onClick={() => setTask({ kind: "remove", hospitals: assigned })}>
                  Remove {countOf(assigned)}
                </Button>
                {otherAdmins.length > 0 && (
                  <Button variant="secondary" onClick={() => setTask({ kind: "move", hospitals: assigned })}>
                    Move to another admin
                  </Button>
                )}
              </>
            )}
            {assignable.length > 0 && (
              <Button onClick={() => setTask({ kind: "assign", hospitals: assignable })}>Assign {countOf(assignable)}</Button>
            )}
          </div>
        </div>
      )}

      <Dialog open={task !== null} onClose={closeDialog} title={task ? TITLES[task.kind] : ""}>
        {task && (
          <Confirmation
            task={task}
            admin={admin}
            otherAdmins={otherAdmins}
            onCancel={closeDialog}
            onDone={() => {
              setTask(null);
              setSelected(new Map());
            }}
          />
        )}
      </Dialog>
    </>
  );
}

const TITLES: Record<Task["kind"], string> = {
  assign: "Assign hospitals",
  move: "Move to another Main Admin",
  remove: "Remove assignment",
};

const NAMES_SHOWN = 8;

function Confirmation({
  task: { kind, hospitals },
  admin,
  otherAdmins,
  onCancel,
  onDone,
}: {
  task: Task;
  admin: AdminOption;
  otherAdmins: AdminOption[];
  onCancel: () => void;
  onDone: () => void;
}) {
  const [target, setTarget] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const fromOthers = kind === "assign" ? hospitals.filter((hospital) => hospital.managed_by_id !== null).length : 0;

  function confirm() {
    const ids = hospitals.map((hospital) => hospital.id);
    startTransition(async () => {
      let result: ActionResult;
      try {
        if (kind === "remove") result = await removeHospitalsAction(admin.id, ids);
        else if (kind === "move") result = await assignHospitalsAction(Number(target), ids, true);
        else result = await assignHospitalsAction(admin.id, ids, fromOthers > 0);
      } catch {
        result = { ok: false, message: "The change could not be saved. Please try again." };
      }
      if (!result.ok) return setError(result.message);
      toast.success(result.message);
      onDone();
    });
  }

  return (
    <div className="flex flex-col gap-4 text-sm leading-6 text-muted">
      {error && <Alert>{error}</Alert>}
      <p>
        {kind === "assign" && `${admin.name} will be able to view and manage ${countOf(hospitals)}.`}
        {kind === "move" && `${admin.name} will lose access to ${countOf(hospitals)}, and the Main Admin you choose will get it.`}
        {kind === "remove" && `${admin.name} will lose access to ${countOf(hospitals)}. Nothing is deleted, and hospital logins keep working.`}
      </p>
      {fromOthers > 0 && (
        <Alert tone="info">
          {fromOthers === 1 ? "1 of them is" : `${fromOthers} of them are`} assigned to another Main Admin, who will lose access.
        </Alert>
      )}
      <ul className="list-disc pl-5 text-ink">
        {hospitals.slice(0, NAMES_SHOWN).map((hospital) => (
          <li key={hospital.id} className="break-words">{hospital.name}</li>
        ))}
        {hospitals.length > NAMES_SHOWN && <li className="text-muted">and {number(hospitals.length - NAMES_SHOWN)} more</li>}
      </ul>
      {kind === "move" && (
        <label className="flex flex-col gap-1.5 font-medium text-ink">
          Main Admin
          <select
            value={target}
            onChange={(event) => setTarget(event.target.value)}
            disabled={isPending}
            className="h-12 w-full rounded-xl border border-line bg-surface px-3 text-[15px] font-normal outline-none focus:border-brand focus:ring-4 focus:ring-brand/15"
          >
            <option value="" disabled>Choose a Main Admin</option>
            {otherAdmins.map((option) => (
              <option key={option.id} value={option.id}>{option.name}</option>
            ))}
          </select>
        </label>
      )}
      <div className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onCancel} disabled={isPending}>Cancel</Button>
        <Button variant={kind === "remove" ? "danger" : "primary"} onClick={confirm} isLoading={isPending} disabled={kind === "move" && !target}>
          {{ assign: "Assign hospitals", move: "Move hospitals", remove: "Remove assignment" }[kind]}
        </Button>
      </div>
    </div>
  );
}
