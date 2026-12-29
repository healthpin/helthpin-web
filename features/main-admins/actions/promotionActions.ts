"use server";

import { revalidatePath } from "next/cache";

import { withAdminToken } from "@/lib/auth/adminRequest";
import { toActionResult, type ActionResult } from "@/lib/forms";

import { demoteHospital, promoteHospital } from "../api/mainAdminsApi";

/** Django allows these for the Super Admin only. They add or remove Main Admin access; the hospital login itself stays. */

function refresh() {
  revalidatePath("/dashboard/hospital-directory", "layout");
  revalidatePath("/manage-admins", "layout");
}

export async function promoteHospitalAction(directoryId: number, name: string): Promise<ActionResult> {
  return toActionResult(async () => {
    await withAdminToken((token) => promoteHospital(token, directoryId));
    refresh();
    return `${name} is now also a Main Admin.`;
  });
}

export async function demoteHospitalAction(directoryId: number, name: string): Promise<ActionResult> {
  return toActionResult(async () => {
    await withAdminToken((token) => demoteHospital(token, directoryId));
    refresh();
    return `${name} is no longer a Main Admin. Its hospital login still works.`;
  });
}
