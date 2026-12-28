import type { SelectFilter } from "./ListFilters";

export const STATUS_FILTER: SelectFilter = {
  name: "status",
  allLabel: "All statuses",
  options: [
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
  ],
};
