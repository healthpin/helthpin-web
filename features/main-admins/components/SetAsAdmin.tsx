"use client";

import Link from "next/link";
import { useCallback, useState, useTransition } from "react";

import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DetailItem } from "@/components/ui/DetailItem";
import { Dialog } from "@/components/ui/Dialog";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils/cn";

import { demoteHospitalAction, promoteHospitalAction } from "../actions/promotionActions";
import type { AdminStatus } from "../types/mainAdmin";

export interface SetAsAdminHospital {
  /** Directory id. */
  id: number;
  name: string;
  phone: string;
  status: AdminStatus;
}

/** What has to happen before a hospital can be set as Main Admin. */
const BLOCKED: Partial<Record<AdminStatus["state"], string>> = {
  no_login: "This hospital has no login yet. Open it and choose Make Partner to create one, then set it as Main Admin.",
  inactive: "This hospital's login is inactive. Open it and activate the login first.",
  password_pending:
    "This hospital still uses the initial password from the bulk upload. It has to sign in and choose its own password first.",
};

/** Give a hospital's own login Main Admin access too, or take that away. Django decides what is possible. */
export function SetAsAdmin({ hospital, asLink = false }: { hospital: SetAsAdminHospital; asLink?: boolean }) {
  const { status } = hospital;
  const [open, setOpen] = useState(false);
  const [problem, setProblem] = useState<string>();
  const [isPending, startTransition] = useTransition();
  const close = useCallback(() => setOpen(false), []);

  if (status.state === "managed") {
    return (
      <span className="text-sm text-muted">
        Managed by{" "}
        <Link href={`/manage-admins/${status.main_admin_id}`} className="font-medium text-brand hover:underline">
          {status.main_admin_name}
        </Link>
      </span>
    );
  }

  const isAdmin = status.state === "main_admin";
  const blocked = BLOCKED[status.state];
  const label = isAdmin ? "Remove Admin" : "Set as Admin";
  const others = status.other_hospitals ?? 0;
  const show = () => {
    setProblem(undefined);
    setOpen(true);
  };

  function confirm() {
    startTransition(async () => {
      const result = await (isAdmin ? demoteHospitalAction : promoteHospitalAction)(hospital.id, hospital.name);
      if (!result.ok) return setProblem(result.message);
      toast.success(result.message);
      setOpen(false);
    });
  }

  return (
    <>
      <span className={cn("inline-flex items-center gap-x-3 gap-y-1", asLink && "flex-wrap lg:flex-col lg:items-end")}>
        {isAdmin && <Badge tone="brand">Main Admin</Badge>}
        {asLink ? (
          <button type="button" onClick={show} className={cn("cursor-pointer whitespace-nowrap hover:underline", isAdmin ? "text-danger" : "text-brand")}>
            <span className="text-sm font-semibold">
              {label}<span className="sr-only">: {hospital.name}</span>
            </span>
          </button>
        ) : (
          <Button variant={isAdmin ? "danger" : "secondary"} onClick={show}>{label}</Button>
        )}
      </span>

      <Dialog open={open} onClose={close} title={isAdmin ? "Remove Main Admin access" : "Set as Main Admin"}>
        <div className="flex flex-col gap-4 text-sm leading-6 text-muted">
          {problem && <Alert>{problem}</Alert>}
          <dl className="grid gap-4 rounded-xl bg-surface-low p-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><DetailItem label="Hospital name">{hospital.name}</DetailItem></div>
            <DetailItem label="Email">{status.email}</DetailItem>
            <DetailItem label="Phone number">{hospital.phone}</DetailItem>
          </dl>
          {blocked ? (
            <Alert tone="info">{blocked}</Alert>
          ) : isAdmin ? (
            <>
              <p>
                This login keeps its Hospital Dashboard and loses the Main Admin Dashboard. The hospital, its data, email and
                password stay the same. It is signed out now and signs in again.
              </p>
              {others > 0 && (
                <Alert tone="info">
                  {others === 1 ? "1 other hospital" : `${others.toLocaleString("en-IN")} other hospitals`} it manages will
                  have no Main Admin until you assign {others === 1 ? "it" : "them"} again. Nothing is deleted.
                </Alert>
              )}
            </>
          ) : (
            <>
              <p>
                This hospital will receive <strong className="text-ink">Main Admin privileges</strong>: it can add, upload
                and manage hospitals. It gets no Super Admin access. Its email and password stay the same.
              </p>
              <Alert tone="info">
                It keeps its Hospital Dashboard, with its bookings, doctors and prescriptions, and can switch to the Main Admin
                Dashboard without signing in again. If it is signed in now, the switch appears within 15 minutes.
              </Alert>
            </>
          )}
          <div className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={close} disabled={isPending}>{blocked ? "Close" : "Cancel"}</Button>
            {!blocked && (
              <Button variant={isAdmin ? "danger" : "primary"} onClick={confirm} isLoading={isPending}>
                {isAdmin ? "Remove Main Admin access" : "Set as Main Admin"}
              </Button>
            )}
          </div>
        </div>
      </Dialog>
    </>
  );
}
