"use server";

import { revalidatePath } from "next/cache";

import { validatePasswordChange } from "@/features/partners/validation";
import { withAdminToken } from "@/lib/auth/adminRequest";
import { readFields, toActionResult, toFormState, type ActionResult, type FormState } from "@/lib/forms";

import { saveMainAdmin, setMainAdminActive, setMainAdminPassword } from "../api/mainAdminsApi";

const FIELDS = ["name", "email", "mobile_number"] as const;

function refresh(id?: number) {
  revalidatePath("/manage-admins");
  if (id) revalidatePath(`/manage-admins/${id}`);
}

/** `id` null creates the account; otherwise it is edited. */
export async function saveMainAdminAction(id: number | null, _previous: FormState, formData: FormData): Promise<FormState> {
  const values = readFields(formData, FIELDS);
  const password = String(formData.get("password") ?? "");
  try {
    const admin = await withAdminToken((token) => saveMainAdmin(token, id, id ? values : { ...values, password }));
    refresh(admin.id);
    return {
      successAt: Date.now(),
      successMessage: id ? "Main Admin updated." : `${admin.name} can now sign in.`,
      id: admin.id,
    };
  } catch (error) {
    return toFormState(error, values);
  }
}

export async function setMainAdminActiveAction(id: number, active: boolean): Promise<ActionResult> {
  return toActionResult(async () => {
    await withAdminToken((token) => setMainAdminActive(token, id, active));
    refresh(id);
    return `Main Admin is now ${active ? "active" : "inactive"}.`;
  });
}

export async function resetMainAdminPasswordAction(id: number, _previous: FormState, formData: FormData): Promise<FormState> {
  const password = String(formData.get("password") ?? "");
  const { password: problem, confirm } = validatePasswordChange(password, String(formData.get("confirm") ?? ""));
  if (problem || confirm) {
    return { fieldErrors: { ...(problem && { password: problem }), ...(confirm && { confirm }) } };
  }
  try {
    await withAdminToken((token) => setMainAdminPassword(token, id, password));
    return { successAt: Date.now(), successMessage: "Password reset. The admin has been signed out." };
  } catch (error) {
    return toFormState(error);
  }
}
