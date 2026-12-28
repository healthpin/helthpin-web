import type { DirectoryHospital } from "@/features/hospital-directory/types/directory";

/** A hospital managed by a Main Admin (list row). Never contains a password. */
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
  results: ManagedHospital[];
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
  totals: { total: number; active: number; inactive: number; added_last_30_days: number };
  by_category: { label: string; count: number }[];
  by_state: { label: string; count: number }[];
  recent: ManagedHospital[];
}

/** A match in the national directory. */
export interface DirectoryMatch {
  id: number;
  hospital_name: string;
  location: string;
  district: string;
  state: string;
}
