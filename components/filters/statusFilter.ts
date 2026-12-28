import type { SelectFilter } from "./ListFilters";

const NO_LOGIN = { value: "no_login", label: "No login yet" };

export const STATUS_FILTER: SelectFilter = {
  name: "status",
  allLabel: "All statuses",
  options: [
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
  ],
};

/** For hospitals, which may not have a login account. */
export const HOSPITAL_STATUS_FILTER: SelectFilter = { ...STATUS_FILTER, options: [...STATUS_FILTER.options, NO_LOGIN] };
