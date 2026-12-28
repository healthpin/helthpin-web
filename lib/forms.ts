import { DjangoApiError } from "@/lib/api/django";

/** Result of a form's Server Action. */
export interface FormState {
  /** Changes on every success, so the form can react once. */
  successAt?: number;
  successMessage?: string;
  /** Id of the created or updated record. */
  id?: number;
  message?: string;
  fieldErrors?: Record<string, string>;
  /** Echoed back after a failure so inputs keep their values. Never a password. */
  values?: Record<string, string>;
}

export interface ActionResult {
  ok: boolean;
  message: string;
}

/** Django error -> form state: field errors for a 400, a banner otherwise. */
export function toFormState(error: unknown, values?: Record<string, string>): FormState {
  if (!(error instanceof DjangoApiError)) throw error;
  if (error.code === "validation_error" && error.fieldErrors) {
    const fieldErrors: Record<string, string> = {};
    for (const [field, messages] of Object.entries(error.fieldErrors)) {
      if (messages?.length) fieldErrors[field] = messages.join(" ");
    }
    const { non_field_errors: general, ...fields } = fieldErrors;
    return { message: general, fieldErrors: fields, values };
  }
  return { message: error.message, values };
}

/** For buttons that only show a toast. */
export async function toActionResult(call: () => Promise<string>): Promise<ActionResult> {
  try {
    return { ok: true, message: await call() };
  } catch (error) {
    if (error instanceof DjangoApiError) return { ok: false, message: error.message };
    throw error;
  }
}

export function readFields(formData: FormData, names: readonly string[]): Record<string, string> {
  return Object.fromEntries(names.map((name) => [name, String(formData.get(name) ?? "").trim()]));
}

/** A single value of a page's ?key= (repeated keys are ignored). */
export function queryValue(value: string | string[] | undefined): string {
  return typeof value === "string" ? value.trim() : "";
}

/** "search=a&page=2" from the non-empty values. */
export function toQueryString(values: Record<string, string | number | undefined>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) if (value) params.set(key, String(value));
  return params.toString();
}

/** A page's ?page=, at least 1. */
export function pageNumber(value: string | string[] | undefined): number {
  return Math.max(1, Math.floor(Number(value)) || 1);
}
