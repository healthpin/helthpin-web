"use client";

import { useActionState, useState } from "react";

import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/PasswordField";
import { cn } from "@/lib/utils/cn";

import { setInitialPasswordAction } from "../actions/portalActions";

/** Replaces the initial password. Django checks these rules again, and more. */
export function InitialPasswordForm() {
  const [state, formAction, isPending] = useActionState(setInitialPasswordAction, {});
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const rules = [
    { text: "At least 8 characters", met: password.length >= 8 },
    { text: "Not only numbers", met: /\D/.test(password) },
    { text: "Both passwords match", met: password !== "" && password === confirm },
  ];
  const errors = state.fieldErrors ?? {};
  const hasFieldErrors = Object.keys(errors).length > 0;

  return (
    <form action={formAction} noValidate className="flex flex-col gap-5">
      {state.message && !hasFieldErrors && <Alert>{state.message}</Alert>}
      <PasswordField
        label="New password" name="new_password" autoComplete="new-password" maxLength={128} autoFocus
        value={password} onChange={(event) => setPassword(event.target.value)}
        error={errors.new_password} disabled={isPending}
      />
      <PasswordField
        label="Confirm new password" name="confirm_password" autoComplete="new-password" maxLength={128}
        value={confirm} onChange={(event) => setConfirm(event.target.value)}
        error={errors.confirm_password} disabled={isPending}
      />
      <ul className="space-y-1 text-sm">
        {rules.map(({ text, met }) => (
          <li key={text} className={cn("flex items-center gap-2", met ? "text-success" : "text-muted")}>
            <span aria-hidden="true" className="w-4 text-center">{met ? "✓" : "•"}</span>
            {text}
            {met && <span className="sr-only">(done)</span>}
          </li>
        ))}
      </ul>
      <Button type="submit" size="lg" fullWidth isLoading={isPending} disabled={!rules.every((rule) => rule.met)}>
        {isPending ? "Saving…" : "Save and continue"}
      </Button>
    </form>
  );
}
