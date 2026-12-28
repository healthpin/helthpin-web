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
