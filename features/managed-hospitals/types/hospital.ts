import type { DirectoryHospital } from "@/features/hospital-directory/types/directory";

/**
 * A hospital in a list: any directory hospital, with its login account if it
 * has one. Never contains a password.
 */
export interface HospitalRow {
  /** The login account's id, null without one. */
  id: number | null;
  /** Always identifies the hospital. */
  hospital_directory_id: number;
  name: string;
  email: string | null;
  category: string;
  is_active: boolean | null;
  state: string;
  district: string;
  mobile_number: string;
  /** When its Main Admin added it or got it from the Super Admin. */
  assigned_at: string;
}

export interface HospitalRowDetail extends HospitalRow {
  details: DirectoryHospital;
}

/** A managed hospital with a login account. */
export interface ManagedHospital {
  id: number;
  name: string;
  email: string;
  category: string;
  is_active: boolean;
  state: string;
  district: string;
  mobile_number: string;
  hospital_directory_id: number;
  /** The signed-in Main Admin's own hospital: its login is changed by the Super Admin only. */
  is_main_admin: boolean;
  created_at: string;
  updated_at: string;
}

export interface ManagedHospitalDetail extends ManagedHospital {
  details: DirectoryHospital;
}

export interface ManagedHospitalPage {
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
  results: HospitalRow[];
  /** States to filter by (Main Admin's own list only). */
  states?: string[];
}

export interface HospitalQuery {
  search?: string;
  status?: string;
  category?: string;
  state?: string;
  page?: number;
}

export interface MainAdminDashboard {
  totals: { total: number; active: number; inactive: number; without_login: number; added_last_30_days: number };
  by_category: { label: string; count: number }[];
  by_state: { label: string; count: number }[];
  recent: HospitalRow[];
}

/** A match in the national directory. */
export interface DirectoryMatch {
  id: number;
  hospital_name: string;
  location: string;
  district: string;
  state: string;
}
