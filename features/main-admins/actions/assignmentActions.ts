"use server";

import { revalidatePath } from "next/cache";

import { withAdminToken } from "@/lib/auth/adminRequest";
import { toActionResult, type ActionResult } from "@/lib/forms";

import { assignHospitals, listAllAssignable, removeHospitals } from "../api/mainAdminsApi";
import type { AssignmentQuery, HospitalChoice } from "../types/mainAdmin";

/** Django allows these for the Super Admin only, and checks every id. */

const hospitals = (count: number) => `${count} ${count === 1 ? "hospital" : "hospitals"}`;

export async function assignHospitalsAction(adminId: number, hospitalIds: number[], reassign: boolean): Promise<ActionResult> {
  return toActionResult(async () => {
    const changed = await withAdminToken((token) => assignHospitals(token, adminId, hospitalIds, reassign));
    revalidatePath("/manage-admins", "layout");
    return `${hospitals(changed)} assigned.`;
  });
}

export async function removeHospitalsAction(adminId: number, hospitalIds: number[]): Promise<ActionResult> {
  return toActionResult(async () => {
    const changed = await withAdminToken((token) => removeHospitals(token, adminId, hospitalIds));
    revalidatePath("/manage-admins", "layout");
    return `${hospitals(changed)} removed from this Main Admin.`;
  });
}

/** Everything matching the filters, for Select all. */
export async function selectAllAction(adminId: number, query: AssignmentQuery): Promise<HospitalChoice[]> {
  return withAdminToken((token) => listAllAssignable(token, adminId, query));
}
