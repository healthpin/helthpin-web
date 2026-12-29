import "server-only";

import type { ManagedHospitalPage } from "@/features/managed-hospitals/types/hospital";
import { djangoFetch } from "@/lib/api/django";
import type { SessionTokens } from "@/lib/auth/cookies";
import { toQueryString } from "@/lib/forms";

import type {
  AssignableHospitalPage,
  AssignmentHistoryPage,
  AssignmentQuery,
  HospitalChoice,
  MainAdmin,
  MainAdminPage,
} from "../types/mainAdmin";

/** Main Admin accounts (/api/v1/admin/main-admins/). Super Admin only. Server-only. */

const BASE = "/admin/main-admins/";

export function listMainAdmins(
  accessToken: string,
  query: { search?: string; status?: string; page?: number; page_size?: number },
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

/** Tokens for working as this Main Admin; recorded by Django, up to 2 hours. */
export async function startImpersonation(accessToken: string, id: number): Promise<SessionTokens> {
  const { access, refresh } = await djangoFetch<SessionTokens>(`${BASE}${id}/login-as/`, { method: "POST", accessToken });
  return { access, refresh };
}

/** Ends it. Takes the Super Admin's own token, not the one being ended. */
export async function endImpersonation(accessToken: string): Promise<void> {
  await djangoFetch(`${BASE}login-as/end/`, { method: "POST", accessToken });
}

// --- Hospitals set as Main Admin, by directory id. ---

export async function promoteHospital(accessToken: string, directoryId: number): Promise<void> {
  await djangoFetch(`${BASE}hospitals/${directoryId}/promote/`, { method: "POST", accessToken });
}

export async function demoteHospital(accessToken: string, directoryId: number): Promise<void> {
  await djangoFetch(`${BASE}hospitals/${directoryId}/demote/`, { method: "POST", accessToken });
}

// --- Hospital assignments. These never change a hospital or its login. ---

export function listAssignableHospitals(
  accessToken: string,
  id: number,
  query: AssignmentQuery & { page: number },
): Promise<AssignableHospitalPage> {
  return djangoFetch(`${BASE}${id}/assignments/?${toQueryString({ ...query })}`, { accessToken });
}

/** Every hospital matching the filters, not only one page. */
export async function listAllAssignable(accessToken: string, id: number, query: AssignmentQuery): Promise<HospitalChoice[]> {
  const path = `${BASE}${id}/assignments/select-all/?${toQueryString({ ...query })}`;
  return (await djangoFetch<{ results: HospitalChoice[] }>(path, { accessToken })).results;
}

export function listAssignmentHistory(accessToken: string, id: number, page: number): Promise<AssignmentHistoryPage> {
  return djangoFetch(`${BASE}${id}/assignments/history/?${toQueryString({ page })}`, { accessToken });
}

/** `reassign` allows taking hospitals from another Main Admin. Returns how many changed. */
export async function assignHospitals(accessToken: string, id: number, hospitalIds: number[], reassign: boolean): Promise<number> {
  const body = { hospital_ids: hospitalIds, reassign };
  return (await djangoFetch<{ changed: number }>(`${BASE}${id}/assignments/`, { method: "POST", body, accessToken })).changed;
}

export async function removeHospitals(accessToken: string, id: number, hospitalIds: number[]): Promise<number> {
  const body = { hospital_ids: hospitalIds };
  return (await djangoFetch<{ changed: number }>(`${BASE}${id}/assignments/remove/`, { method: "POST", body, accessToken })).changed;
}
