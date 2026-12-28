import "server-only";

import { djangoFetch } from "@/lib/api/django";
import { toQueryString } from "@/lib/forms";

import type { HospitalImport, HospitalImportPage, HospitalImportRowPage } from "../types/hospitalImport";

/**
 * Bulk hospital uploads (/api/v1/hospital-imports/). Server-only. Django
 * shows a Super Admin every import and a Main Admin only their own.
 */
const BASE = "/hospital-imports/";

export function listImports(accessToken: string, page: number): Promise<HospitalImportPage> {
  return djangoFetch(`${BASE}?${toQueryString({ page })}`, { accessToken });
}

export async function getImport(accessToken: string, id: number): Promise<HospitalImport> {
  return (await djangoFetch<{ hospital_import: HospitalImport }>(`${BASE}${id}/`, { accessToken })).hospital_import;
}

export function listImportRows(accessToken: string, id: number, query: { status: string; page: number }): Promise<HospitalImportRowPage> {
  return djangoFetch(`${BASE}${id}/rows/?${toQueryString(query)}`, { accessToken });
}

/** Imports for a few seconds and reports how far it got. */
export async function runImport(accessToken: string, id: number): Promise<HospitalImport> {
  const data = await djangoFetch<{ hospital_import: HospitalImport }>(`${BASE}${id}/run/`, { method: "POST", accessToken });
  return data.hospital_import;
}
