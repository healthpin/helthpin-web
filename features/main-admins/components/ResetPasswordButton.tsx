"use client";

import { useCallback, useState, useTransition, type FormEvent } from "react";

import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { PasswordField } from "@/components/ui/PasswordField";
import { toast } from "@/components/ui/toast";
import { PASSWORD_MAX_LENGTH, validatePasswordChange } from "@/features/partners/validation";
import type { FormState } from "@/lib/forms";

import { resetMainAdminPasswordAction } from "../actions/mainAdminActions";
import { MAIN_ADMIN_PASSWORD_HINT } from "../passwordHint";
import type { MainAdmin } from "../types/mainAdmin";

type Target = Pick<MainAdmin, "id" | "name" | "email">;

/** Sets a new password for one Main Admin, after a confirmation naming them. */
export function ResetPasswordButton({ admin, asLink = false }: { admin: Target; asLink?: boolean }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      {asLink ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="cursor-pointer text-brand hover:underline"
        >
          {/* On a span: the global button font rule overrides text classes on the button. */}
          <span className="text-sm font-semibold">
            Reset Password<span className="sr-only"> of {admin.name}</span>
          </span>
        </button>
      ) : (
        <Button variant="secondary" onClick={() => setOpen(true)}>
          Reset Password
        </Button>
      )}
      <Dialog open={open} onClose={close} title="Reset Password" description={`${admin.name} (${admin.email})`}>
        {/* Mounted only while open, so typed passwords are dropped on close. */}
        {open && <ResetPasswordForm admin={admin} onDone={close} />}
      </Dialog>
    </>
  );
}

function ResetPasswordForm({ admin, onDone }: { admin: Target; onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [state, setState] = useState<FormState>({});
  const [isPending, startTransition] = useTransition();

  /** Django checks the password again, and more (common, too like the email). */
  function review(event: FormEvent) {
    event.preventDefault();
    const errors = validatePasswordChange(password, confirm);
    if (!errors.password && (password.length < 8 || /^\d+$/.test(password))) errors.password = MAIN_ADMIN_PASSWORD_HINT;
    const valid = !errors.password && !errors.confirm;
    setState(valid ? {} : { fieldErrors: { ...errors } as Record<string, string> });
    setConfirming(valid);
  }

  function reset() {
    startTransition(async () => {
      // FormData, not plain arguments: those are printed in the development log.
      const data = new FormData();
      data.set("password", password);
      data.set("confirm", confirm);
      const result = await resetMainAdminPasswordAction(admin.id, {}, data);
      if (result.successAt) {
        toast.success(`Password reset for ${admin.name}.`);
        onDone();
      } else {
        setState(result);
        setConfirming(false);
      }
    });
  }

  if (confirming) {
    return (
      <div key="confirm">
        <p className="text-sm text-ink">
          Reset the password of <strong>{admin.name}</strong> ({admin.email})?
        </p>
        <p className="mt-2 text-sm text-muted">
          The current password stops working now, and devices already signed in are signed out shortly. Their email and
          hospitals stay the same.
        </p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setConfirming(false)} disabled={isPending} autoFocus>
            Back
          </Button>
          <Button onClick={reset} isLoading={isPending}>
            {isPending ? "Resetting…" : "Yes, reset password"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form key="form" onSubmit={review} noValidate className="flex flex-col gap-4">
      {state.message && <Alert>{state.message}</Alert>}
      <PasswordField
        label="New password" autoComplete="new-password" maxLength={PASSWORD_MAX_LENGTH} autoFocus
        value={password} onChange={(event) => setPassword(event.target.value)}
        hint={MAIN_ADMIN_PASSWORD_HINT} error={state.fieldErrors?.password}
      />
      <PasswordField
        label="Confirm new password" autoComplete="new-password" maxLength={PASSWORD_MAX_LENGTH}
        value={confirm} onChange={(event) => setConfirm(event.target.value)}
        error={state.fieldErrors?.confirm}
      />
      <div className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit">Continue</Button>
      </div>
    </form>
  );
}
