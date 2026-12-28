export type RowStatus = "valid" | "invalid" | "duplicate" | "imported" | "failed";

/** One uploaded file (GET /hospital-imports/{id}/). */
export interface HospitalImport {
  id: number;
  file_name: string;
  /** preview: checked, not confirmed. importing: confirmed, rows still waiting. */
  status: "preview" | "importing" | "completed";
  uploaded_by: string;
  is_mine: boolean;
  total: number;
  counts: Record<RowStatus, number>;
  created_at: string;
  completed_at: string | null;
}

/** The Excel columns, by Django's names. */
export type ImportField =
  | "hospital_name" | "hospital_category" | "phone" | "email" | "address" | "state"
  | "district" | "city" | "pincode" | "latitude" | "longitude";

export interface HospitalImportRow {
  /** Row number in the Excel file. */
  row_number: number;
  data: Record<ImportField, string>;
  status: RowStatus;
  errors: { field: ImportField | ""; message: string }[];
  hospital_id: number | null;
  hospital_directory_id: number | null;
}

interface Page<T> {
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
  results: T[];
}

export type HospitalImportPage = Page<HospitalImport>;
export type HospitalImportRowPage = Page<HospitalImportRow>;
