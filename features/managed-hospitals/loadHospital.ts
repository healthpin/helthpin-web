import "server-only";

import { notFound } from "next/navigation";

import { DjangoApiError } from "@/lib/api/django";
import { withMainAdminToken } from "@/lib/auth/mainAdminRequest";

import { getHospital } from "./api/managedHospitalsApi";
import type { ManagedHospitalDetail } from "./types/hospital";

/** One of the signed-in Main Admin's hospitals; anything else is a 404. */
export async function loadHospital(rawId: string): Promise<ManagedHospitalDetail> {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id < 1) notFound();
  try {
    return await withMainAdminToken((token) => getHospital(token, id));
  } catch (error) {
    if (error instanceof DjangoApiError && error.status === 404) notFound();
    throw error;
  }
}
