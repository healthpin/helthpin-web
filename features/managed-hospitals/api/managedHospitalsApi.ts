import "server-only";

import { djangoFetch } from "@/lib/api/django";
import { toQueryString } from "@/lib/forms";

import type {
  DirectoryMatch,
  HospitalRowDetail,
  HospitalQuery,
  MainAdminDashboard,
  ManagedHospitalDetail,
  ManagedHospitalPage,
} from "../types/hospital";

/** The signed-in Main Admin's hospitals (/api/v1/main-admin/). Server-only. */

const BASE = "/main-admin/hospitals/";

export function getDashboard(accessToken: string): Promise<MainAdminDashboard> {
  return djangoFetch("/main-admin/dashboard/", { accessToken });
}

export function listHospitals(accessToken: string, query: HospitalQuery): Promise<ManagedHospitalPage> {
  return djangoFetch(`${BASE}?${toQueryString({ ...query })}`, { accessToken });
}

export async function getHospital(accessToken: string, id: number): Promise<ManagedHospitalDetail> {
  return (await djangoFetch<{ hospital: ManagedHospitalDetail }>(`${BASE}${id}/`, { accessToken })).hospital;
}

/** One of their hospitals by directory id, also without a login account. */
export async function getDirectoryHospital(accessToken: string, directoryId: number): Promise<HospitalRowDetail> {
  return (await djangoFetch<{ hospital: HospitalRowDetail }>(`${BASE}directory/${directoryId}/`, { accessToken })).hospital;
}

/** Creates a hospital, or edits it when `id` is given. */
export async function saveHospital(
  accessToken: string,
  id: number | null,
  body: Record<string, string>,
): Promise<ManagedHospitalDetail> {
  const data = await djangoFetch<{ hospital: ManagedHospitalDetail }>(id ? `${BASE}${id}/` : BASE, {
    method: id ? "PATCH" : "POST",
    body,
    accessToken,
  });
  return data.hospital;
}

export async function setHospitalActive(accessToken: string, id: number, active: boolean): Promise<void> {
  await djangoFetch(`${BASE}${id}/${active ? "activate" : "deactivate"}/`, { method: "POST", accessToken });
}

export async function setHospitalPassword(accessToken: string, id: number, password: string): Promise<void> {
  await djangoFetch(`${BASE}${id}/password/`, { method: "POST", body: { password }, accessToken });
}

/** National directory lookup (public hospital information, max 10 rows). */
export async function searchDirectory(accessToken: string, search: string): Promise<DirectoryMatch[]> {
  const qs = toQueryString({ autocomplete: "true", search });
  return (await djangoFetch<{ results: DirectoryMatch[] }>(`/hospitals/directory/?${qs}`, { accessToken })).results;
}
