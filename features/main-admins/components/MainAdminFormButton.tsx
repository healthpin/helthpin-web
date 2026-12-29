"use client";

import { useActionState, useCallback, useEffect, useRef, useState } from "react";

import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { PlusIcon } from "@/components/ui/icons";
import { PasswordField } from "@/components/ui/PasswordField";
import { TextField } from "@/components/ui/TextField";
import { toast } from "@/components/ui/toast";

import { saveMainAdminAction } from "../actions/mainAdminActions";
import { MAIN_ADMIN_PASSWORD_HINT } from "../passwordHint";
import type { MainAdmin } from "../types/mainAdmin";

/** "Create Main Admin", or "Edit details" when `admin` is given. */
export function MainAdminFormButton({ admin }: { admin?: MainAdmin }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <Button
        variant={admin ? "secondary" : "primary"}
        onClick={() => setOpen(true)}
        leadingIcon={admin ? undefined : <PlusIcon width={18} height={18} />}
      >
        {admin ? "Edit details" : "Create Main Admin"}
      </Button>
      <Dialog
        open={open}
        onClose={close}
        title={admin ? "Edit Main Admin" : "Create Main Admin"}
        description={admin ? undefined : "They sign in with this email and password, and manage only the hospitals they add or are assigned."}
      >
        {/* Mounted only while open, so each opening starts from saved values. */}
        {open && <MainAdminForm admin={admin} onDone={close} />}
      </Dialog>
    </>
  );
}

function MainAdminForm({ admin, onDone }: { admin?: MainAdmin; onDone: () => void }) {
  const [state, formAction, isPending] = useActionState(saveMainAdminAction.bind(null, admin?.id ?? null), {});
  const handledSuccess = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (state.successAt && state.successAt !== handledSuccess.current) {
      handledSuccess.current = state.successAt;
      toast.success(state.successMessage ?? "Saved.");
      onDone();
    }
  }, [state, onDone]);

  const field = (name: "name" | "email" | "mobile_number") => ({
    name,
    defaultValue: state.values?.[name] ?? admin?.[name] ?? undefined,
    error: state.fieldErrors?.[name],
    disabled: isPending,
    autoComplete: "off",
  });

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
      {state.message && <Alert>{state.message}</Alert>}
      <TextField label="Name" {...field("name")} autoFocus />
      <TextField label="Email" type="email" {...field("email")} />
      <TextField label="Mobile number" type="tel" {...field("mobile_number")} hint="10-digit Indian mobile number." />
      {!admin && (
        <PasswordField
          label="Password"
          name="password"
          autoComplete="new-password"
          hint={MAIN_ADMIN_PASSWORD_HINT}
          error={state.fieldErrors?.password}
          disabled={isPending}
        />
      )}
      <div className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onDone} disabled={isPending}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isPending}>
          {isPending ? "Saving…" : admin ? "Save changes" : "Create Main Admin"}
        </Button>
      </div>
    </form>
  );
}
