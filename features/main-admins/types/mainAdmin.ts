import type { HospitalRow, ManagedHospitalPage } from "@/features/managed-hospitals/types/hospital";

/** A Main Admin account as the Super Admin API returns it. Never contains a password. */
export interface MainAdmin {
  id: number;
  name: string;
  email: string;
  mobile_number: string;
  is_active: boolean;
  hospital_count: number;
  active_hospital_count: number;
  last_login: string | null;
  password_reset_at: string | null;
  /** Email of the Super Admin who did it. */
  password_reset_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface MainAdminPage {
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
  results: MainAdmin[];
}

/** Any hospital in the database, with the Main Admin who manages it now. */
export interface AssignableHospital extends Omit<HospitalRow, "mobile_number" | "assigned_at"> {
  city: string;
  pincode: string;
  managed_by: { id: number; name: string } | null;
}

export interface AssignableHospitalPage extends Omit<ManagedHospitalPage, "results"> {
  results: AssignableHospital[];
}

export interface AssignmentQuery {
  search?: string;
  category?: string;
  state?: string;
  district?: string;
  city?: string;
  assignment?: string;
}

/** A hospital picked for assigning, moving or removing. */
export interface HospitalChoice {
  /** Directory id. */
  id: number;
  name: string;
  managed_by_id: number | null;
}

/** One line of a Main Admin's assignment history. */
export interface AssignmentEntry {
  id: number;
  hospital_name: string;
  hospital_directory_id: number;
  assigned_by: string | null;
  assigned_at: string;
  removed_by: string | null;
  removed_at: string | null;
}

export interface AssignmentHistoryPage extends Omit<ManagedHospitalPage, "results"> {
  results: AssignmentEntry[];
}
