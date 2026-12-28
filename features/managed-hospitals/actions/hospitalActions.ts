"use server";

import { revalidatePath } from "next/cache";

import { validatePasswordChange } from "@/features/partners/validation";
import { withMainAdminToken } from "@/lib/auth/mainAdminRequest";
import { readFields, toActionResult, toFormState, type ActionResult, type FormState } from "@/lib/forms";

import { saveHospital, searchDirectory, setHospitalActive, setHospitalPassword } from "../api/managedHospitalsApi";
import { DETAIL_FIELD_NAMES } from "../fields";
import type { DirectoryMatch } from "../types/hospital";

/** Every page of the Main Admin area shows hospital data. */
const refresh = () => revalidatePath("/main-admin", "layout");

export async function addHospitalAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const fromDirectory = formData.get("source") === "directory";
  const values = readFields(formData, [
    "email",
    "category",
    ...(fromDirectory ? ["hospital_directory_id"] : DETAIL_FIELD_NAMES),
  ]);
  if (fromDirectory && !values.hospital_directory_id) {
    return { values, fieldErrors: { hospital_directory_id: "Search for the hospital and select it." } };
  }
  try {
    const hospital = await withMainAdminToken((token) =>
      saveHospital(token, null, { ...values, password: String(formData.get("password") ?? "") }),
    );
    refresh();
    return { successAt: Date.now(), successMessage: `${hospital.name} was added.`, id: hospital.id };
  } catch (error) {
    return toFormState(error, values);
  }
}

export async function updateHospitalAction(id: number, _previous: FormState, formData: FormData): Promise<FormState> {
  const values = readFields(formData, ["email", "category", ...DETAIL_FIELD_NAMES]);
  try {
    const hospital = await withMainAdminToken((token) => saveHospital(token, id, values));
    refresh();
    return { successAt: Date.now(), successMessage: `${hospital.name} was updated.`, id };
  } catch (error) {
    return toFormState(error, values);
  }
}

export async function setHospitalActiveAction(id: number, active: boolean): Promise<ActionResult> {
  return toActionResult(async () => {
    await withMainAdminToken((token) => setHospitalActive(token, id, active));
    refresh();
    return `Hospital is now ${active ? "active" : "inactive"}.`;
  });
}

export async function resetHospitalPasswordAction(id: number, _previous: FormState, formData: FormData): Promise<FormState> {
  const password = String(formData.get("password") ?? "");
  const { password: problem, confirm } = validatePasswordChange(password, String(formData.get("confirm") ?? ""));
  if (problem || confirm) {
    return { fieldErrors: { ...(problem && { password: problem }), ...(confirm && { confirm }) } };
  }
  try {
    await withMainAdminToken((token) => setHospitalPassword(token, id, password));
    return { successAt: Date.now(), successMessage: "Password reset. The hospital has been signed out." };
  } catch (error) {
    return toFormState(error);
  }
}

export async function searchDirectoryAction(search: string): Promise<DirectoryMatch[]> {
  const term = String(search).trim().slice(0, 100);
  return term.length < 2 ? [] : withMainAdminToken((token) => searchDirectory(token, term));
}
