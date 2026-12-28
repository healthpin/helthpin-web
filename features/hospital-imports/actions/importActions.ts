"use server";

import { DjangoApiError } from "@/lib/api/django";
import { withAdminToken } from "@/lib/auth/adminRequest";

import { runImport } from "../api/hospitalImportsApi";
import type { HospitalImport } from "../types/hospitalImport";

/**
 * Confirms an import, or continues it: Django creates hospitals for a few
 * seconds per call, and only for the admin who uploaded the file.
 */
export async function runImportAction(id: number): Promise<{ batch: HospitalImport } | { error: string }> {
  try {
    return { batch: await withAdminToken((token) => runImport(token, id)) };
  } catch (error) {
    if (error instanceof DjangoApiError) return { error: error.message };
    throw error;
  }
}
