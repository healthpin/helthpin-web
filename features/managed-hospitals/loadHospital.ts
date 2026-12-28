import "server-only";

import { notFound } from "next/navigation";

import { DjangoApiError } from "@/lib/api/django";
import { withMainAdminToken } from "@/lib/auth/mainAdminRequest";

import { getDirectoryHospital, getHospital } from "./api/managedHospitalsApi";
import type { HospitalRowDetail, ManagedHospitalDetail } from "./types/hospital";

/** One of the signed-in Main Admin's hospitals; anything else is a 404. */
export function loadHospital(rawId: string): Promise<ManagedHospitalDetail> {
  return load(rawId, getHospital);
}

/** The same by directory id, for hospitals that may have no login account. */
export function loadDirectoryHospital(rawId: string): Promise<HospitalRowDetail> {
  return load(rawId, getDirectoryHospital);
}

async function load<T>(rawId: string, get: (token: string, id: number) => Promise<T>): Promise<T> {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id < 1) notFound();
  try {
    return await withMainAdminToken((token) => get(token, id));
  } catch (error) {
    if (error instanceof DjangoApiError && error.status === 404) notFound();
    throw error;
  }
}
