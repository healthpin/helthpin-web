"use client";

import { useActionState, useCallback, useEffect, useRef, useState, useTransition } from "react";

import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { PasswordField } from "@/components/ui/PasswordField";
import { toast } from "@/components/ui/toast";
import type { ActionResult, FormState } from "@/lib/forms";

type PasswordAction = (previous: FormState, formData: FormData) => Promise<FormState>;

interface AccountControlsProps {
  /** Shown in the dialogs, e.g. the admin's or hospital's name. */
  name: string;
  isActive: boolean;
  deactivateNote: string;
  passwordHint?: string;
  /** Server Actions, already bound to the account. */
  setActive: (active: boolean) => Promise<ActionResult>;
  /** Leave out where the page has its own reset button. */
  resetPassword?: PasswordAction;
}

/** Reset password and activate / deactivate, each with its own dialog. */
export function AccountControls({ name, isActive, deactivateNote, passwordHint, setActive, resetPassword }: AccountControlsProps) {
  const [dialog, setDialog] = useState<"password" | "status" | null>(null);
  const [isPending, startTransition] = useTransition();
  const close = useCallback(() => setDialog(null), []);
  const verb = isActive ? "Deactivate" : "Activate";

  function changeStatus() {
    startTransition(async () => {
      const result = await setActive(!isActive);
      setDialog(null);
      if (result.ok) toast.success(result.message);
      else toast.error(result.message);
    });
  }

  return (
    <>
      {resetPassword && (
        <Button variant="secondary" onClick={() => setDialog("password")}>
          Reset password
        </Button>
      )}
      <Button variant={isActive ? "danger" : "primary"} onClick={() => setDialog("status")}>
        {verb}
      </Button>

      <Dialog
        open={dialog === "password"}
        onClose={close}
        title="Reset password"
        description={`Set a new password for ${name}. They will be signed out and must use the new one.`}
      >
        {dialog === "password" && resetPassword && <PasswordForm action={resetPassword} hint={passwordHint} onDone={close} />}
      </Dialog>

      <Dialog open={dialog === "status"} onClose={close} title={`${verb} ${name}?`}>
        <p className="text-sm text-muted">{isActive ? deactivateNote : `${name} will be able to sign in again.`}</p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={close} disabled={isPending}>
            Cancel
          </Button>
          <Button variant={isActive ? "danger" : "primary"} onClick={changeStatus} isLoading={isPending}>
            {verb}
          </Button>
        </div>
      </Dialog>
    </>
  );
}

function PasswordForm({ action, hint, onDone }: { action: PasswordAction; hint?: string; onDone: () => void }) {
  const [state, formAction, isPending] = useActionState(action, {});
  const handledSuccess = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (state.successAt && state.successAt !== handledSuccess.current) {
      handledSuccess.current = state.successAt;
      toast.success(state.successMessage ?? "Password updated.");
      onDone();
    }
  }, [state, onDone]);

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
      {state.message && <Alert>{state.message}</Alert>}
      <PasswordField label="New password" name="password" autoComplete="new-password" hint={hint} error={state.fieldErrors?.password} disabled={isPending} autoFocus />
      <PasswordField label="Confirm new password" name="confirm" autoComplete="new-password" error={state.fieldErrors?.confirm} disabled={isPending} />
      <div className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onDone} disabled={isPending}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isPending}>
          {isPending ? "Saving…" : "Reset password"}
        </Button>
      </div>
    </form>
  );
}
