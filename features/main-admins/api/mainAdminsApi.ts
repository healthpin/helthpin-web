import "server-only";

import type { ManagedHospitalPage } from "@/features/managed-hospitals/types/hospital";
import { djangoFetch } from "@/lib/api/django";
import { toQueryString } from "@/lib/forms";

import type { MainAdmin, MainAdminPage } from "../types/mainAdmin";

/** Main Admin accounts (/api/v1/admin/main-admins/). Super Admin only. Server-only. */

const BASE = "/admin/main-admins/";

export function listMainAdmins(
  accessToken: string,
  query: { search?: string; status?: string; page?: number },
): Promise<MainAdminPage> {
  return djangoFetch(`${BASE}?${toQueryString(query)}`, { accessToken });
}

export async function getMainAdmin(accessToken: string, id: number): Promise<MainAdmin> {
  return (await djangoFetch<{ main_admin: MainAdmin }>(`${BASE}${id}/`, { accessToken })).main_admin;
}

export function listMainAdminHospitals(accessToken: string, id: number, page: number): Promise<ManagedHospitalPage> {
  return djangoFetch(`${BASE}${id}/hospitals/?${toQueryString({ page })}`, { accessToken });
}

/** Creates a Main Admin, or edits one when `id` is given. */
export async function saveMainAdmin(accessToken: string, id: number | null, body: Record<string, string>): Promise<MainAdmin> {
  const data = await djangoFetch<{ main_admin: MainAdmin }>(id ? `${BASE}${id}/` : BASE, {
    method: id ? "PATCH" : "POST",
    body,
    accessToken,
  });
  return data.main_admin;
}

export async function setMainAdminActive(accessToken: string, id: number, active: boolean): Promise<void> {
  await djangoFetch(`${BASE}${id}/${active ? "activate" : "deactivate"}/`, { method: "POST", accessToken });
}

export async function setMainAdminPassword(accessToken: string, id: number, password: string): Promise<void> {
  await djangoFetch(`${BASE}${id}/password/`, { method: "POST", body: { password }, accessToken });
}
