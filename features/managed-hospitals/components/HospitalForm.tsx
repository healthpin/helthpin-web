"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";

import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card } from "@/components/ui/Card";
import { PasswordField } from "@/components/ui/PasswordField";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import { toast } from "@/components/ui/toast";
import { PARTNER_CATEGORIES } from "@/features/partners/validation";
import type { FormState } from "@/lib/forms";
import { cn } from "@/lib/utils/cn";

import { addHospitalAction, updateHospitalAction } from "../actions/hospitalActions";
import { HOSPITAL_SECTIONS } from "../fields";
import type { DirectoryMatch, ManagedHospitalDetail } from "../types/hospital";
import { DirectoryPicker } from "./DirectoryPicker";

const LIST = "/main-admin/hospitals";
const SOURCES = [
  { value: "new", label: "Enter a new hospital" },
  { value: "directory", label: "Find in directory" },
] as const;

/**
 * Add a hospital, or edit one when `hospital` is given. `listed` preselects a
 * directory hospital that only needs a login. Django validates.
 */
export function HospitalForm({ hospital, listed, states }: { hospital?: ManagedHospitalDetail; listed?: DirectoryMatch; states: string[] }) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState<FormState, FormData>(
    hospital ? updateHospitalAction.bind(null, hospital.id) : addHospitalAction,
    {},
  );
  const [source, setSource] = useState<(typeof SOURCES)[number]["value"]>(listed ? "directory" : "new");
  // Empty required fields are caught before submitting, so a typed password isn't lost.
  const [missing, setMissing] = useState<Record<string, string>>({});
  const form = useRef<HTMLFormElement>(null);

  const errors: Record<string, string | undefined> = { ...state.fieldErrors, ...missing };
  const value = (name: string, saved = "") => state.values?.[name] ?? saved;

  useEffect(() => {
    if (state.successAt && state.id) {
      toast.success(state.successMessage ?? "Saved.");
      router.push(`${LIST}/${state.id}`);
    }
  }, [state, router]);

  // Take the user to the first problem; the form is long.
  useEffect(() => {
    form.current?.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"]')?.scrollIntoView({ block: "center" });
    form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus({ preventScroll: true });
  }, [state, missing]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const empty: Record<string, string> = {};
    for (const element of event.currentTarget.elements) {
      if (
        (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement) &&
        element.required && !element.value.trim()
      ) {
        empty[element.name] = "This field is required.";
      }
    }
    setMissing(empty);
    if (Object.keys(empty).length) event.preventDefault();
  }

  return (
    <form ref={form} action={formAction} onSubmit={handleSubmit} noValidate className="flex max-w-4xl flex-col gap-5">
      {state.message && <Alert>{state.message}</Alert>}
      <p className="text-sm text-muted">Fields marked * are required.</p>

      {!hospital && (
        <fieldset disabled={isPending} className="grid gap-3 sm:grid-cols-2">
          <legend className="sr-only">How do you want to add the hospital?</legend>
          {SOURCES.map((option) => (
            <label
              key={option.value}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold",
                source === option.value ? "border-brand bg-brand-soft text-brand" : "border-line bg-surface text-muted",
              )}
            >
              <input
                type="radio"
                name="source"
                value={option.value}
                checked={source === option.value}
                onChange={() => {
                  setSource(option.value);
                  setMissing({});
                }}
                className="accent-brand"
              />
              {option.label}
            </label>
          ))}
        </fieldset>
      )}

      {source === "directory" ? (
        <Section title="Hospital">
          <div className="sm:col-span-2">
            <DirectoryPicker initial={listed} error={errors.hospital_directory_id} disabled={isPending} />
          </div>
        </Section>
      ) : (
        HOSPITAL_SECTIONS.map((section) => (
          <Section key={section.title} title={section.title}>
            {section.fields.map(({ name, label, multiline, required, hint }) => {
              const props = {
                name,
                required,
                label: required ? `${label} *` : label,
                defaultValue: value(name, hospital?.details[name]),
                error: errors[name],
                hint,
                disabled: isPending,
              };
              return multiline ? (
                <TextArea key={name} {...props} />
              ) : (
                <TextField
                  key={name}
                  {...props}
                  list={name === "state" ? "state-options" : undefined}
                  inputMode={name === "pincode" ? "numeric" : undefined}
                />
              );
            })}
          </Section>
        ))
      )}
      <datalist id="state-options">
        {states.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>

      <Section title="Hospital login" description={hospital?.is_main_admin ? "This is your own login. Change its email or password in the Hospital Dashboard, under Profile & Settings." : "The hospital signs in to its own dashboard with this account."}>
        <TextField
          label="Login email *"
          name="email"
          type="email"
          autoComplete="off"
          required
          readOnly={hospital?.is_main_admin}
          defaultValue={value("email", hospital?.email)}
          error={errors.email}
          disabled={isPending}
        />
        <SelectField
          label="Type *"
          name="category"
          required
          placeholder="Select a type"
          options={PARTNER_CATEGORIES}
          defaultValue={value("category", hospital?.category)}
          error={errors.category}
          disabled={isPending}
        />
        {!hospital && (
          <PasswordField
            label="Password *"
            name="password"
            autoComplete="new-password"
            required
            error={errors.password}
            disabled={isPending}
          />
        )}
      </Section>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <ButtonLink href={hospital ? `${LIST}/${hospital.id}` : LIST} variant="secondary">
          Cancel
        </ButtonLink>
        <Button type="submit" isLoading={isPending}>
          {isPending ? "Saving…" : hospital ? "Save changes" : "Add hospital"}
        </Button>
      </div>
    </form>
  );
}

function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <Card className="p-5 sm:p-6">
      <h3 className="text-base font-semibold text-ink">{title}</h3>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">{children}</div>
    </Card>
  );
}

function TextArea({ name, label, error, ...props }: { name: string; label: string; error?: string; hint?: string; required?: boolean; defaultValue?: string; disabled?: boolean }) {
  const { hint, ...rest } = props;
  const id = `hospital-${name}`;
  const message = error ?? hint;
  return (
    <div className="flex flex-col gap-1.5 sm:col-span-2">
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      <textarea
        id={id}
        name={name}
        rows={2}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? `${id}-message` : undefined}
        className={cn(
          "w-full rounded-xl border bg-surface px-3.5 py-2.5 text-[15px] text-ink outline-none focus:ring-4",
          error ? "border-danger focus:border-danger focus:ring-danger/15" : "border-line focus:border-brand focus:ring-brand/15",
        )}
        {...rest}
      />
      {message && <p id={`${id}-message`} className={cn("text-sm", error ? "text-danger" : "text-muted")}>{message}</p>}
    </div>
  );
}
