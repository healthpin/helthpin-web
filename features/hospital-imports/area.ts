import type { HospitalImportRow } from "./types/hospitalImport";

/** What differs between the Super Admin's and the Main Admin's pages. */
export interface ImportArea {
  base: string;
  /** Details page of an imported hospital. */
  hospitalHref: (row: HospitalImportRow) => string | 0 | null;
  /** The Super Admin's history lists every admin's imports. */
  showUploader: boolean;
}

export const SUPER_ADMIN_IMPORTS: ImportArea = {
  base: "/bulk-upload",
  hospitalHref: (row) => row.hospital_directory_id && `/dashboard/hospital-directory/${row.hospital_directory_id}`,
  showUploader: true,
};

export const MAIN_ADMIN_IMPORTS: ImportArea = {
  base: "/main-admin/bulk-upload",
  hospitalHref: (row) => row.hospital_id && `/main-admin/hospitals/${row.hospital_id}`,
  showUploader: false,
};
