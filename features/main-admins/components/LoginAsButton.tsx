"use client";

import { useCallback, useState, useTransition } from "react";

import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";

import { loginAsMainAdminAction } from "../actions/loginAsActions";
import type { MainAdmin } from "../types/mainAdmin";

/** Opens the Main Admin's dashboard as them, after a confirmation. Not for inactive accounts. */
export function LoginAsButton({ admin, asLink = false }: { admin: MainAdmin; asLink?: boolean }) {
  const [open, setOpen] = useState(false);
  const [problem, setProblem] = useState<string>();
  const [isPending, startTransition] = useTransition();
  const close = useCallback(() => setOpen(false), []);
  const trigger = {
    onClick: () => {
      setProblem(undefined);
      setOpen(true);
    },
    disabled: !admin.is_active,
    title: admin.is_active ? undefined : "This account is inactive. Activate it first.",
  };

  function confirm() {
    startTransition(async () => {
      const failure = await loginAsMainAdminAction(admin.id); // redirects on success
      if (failure) setProblem(failure.message);
    });
  }

  return (
    <>
      {asLink ? (
        <button
          type="button"
          {...trigger}
          className="cursor-pointer text-brand hover:underline disabled:cursor-not-allowed disabled:text-subtle disabled:no-underline"
        >
          <span className="text-sm font-semibold">
            Login as Admin<span className="sr-only">: {admin.name}</span>
          </span>
        </button>
      ) : (
        <Button variant="secondary" {...trigger}>
          Login as Admin
        </Button>
      )}
      <Dialog open={open} onClose={close} title="Login as Admin">
        {problem && <div className="mb-4"><Alert>{problem}</Alert></div>}
        <p className="text-sm text-ink">
          Access HealthPin as <strong>{admin.name}</strong> ({admin.email})?
        </p>
        <p className="mt-2 text-sm text-muted">
          You will see and change their hospitals with their permissions, for up to 2 hours. What you do is recorded
          under your account. Return to Super Admin at any time without signing in again.
        </p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={close} disabled={isPending}>
            Cancel
          </Button>
          <Button onClick={confirm} isLoading={isPending}>
            {isPending ? "Opening…" : "Login as Admin"}
          </Button>
        </div>
      </Dialog>
    </>
  );
}
