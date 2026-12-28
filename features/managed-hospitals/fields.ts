import { DIRECTORY_FIELDS } from "@/features/hospital-directory/fields";

type FieldName = (typeof DIRECTORY_FIELDS)[number]["name"];

/** Must match REQUIRED_DETAILS in Django's apps/main_admin/serializers.py. */
const REQUIRED: readonly FieldName[] = [
  "hospital_name",
  "address_original_first_line",
  "state",
  "district",
  "pincode",
  "mobile_number",
];

const HINTS: Partial<Record<FieldName, string>> = {
  location_coordinates: "Latitude, longitude. Needed for the hospital to appear in the app's nearby search.",
  hospital_category: "As shown in the directory, e.g. Multi-speciality.",
};

const SECTION_FIELDS: { title: string; names: FieldName[] }[] = [
  { title: "Basic details", names: ["hospital_name", "hospital_category"] },
  {
    title: "Location",
    names: ["address_original_first_line", "location", "state", "district", "subdistrict", "pincode", "location_coordinates"],
  },
  {
    title: "Contact",
    names: ["mobile_number", "telephone", "emergency_num", "ambulance_phone_no", "bloodbank_phone_no", "website"],
  },
  { title: "Medical services", names: ["discipline_systems_of_medicine", "specialties", "facilities"] },
];

/** Hospital detail fields grouped for the form and the details page. */
export const HOSPITAL_SECTIONS = SECTION_FIELDS.map(({ title, names }) => ({
  title,
  fields: names.map((name) => ({
    ...DIRECTORY_FIELDS.find((field) => field.name === name)!,
    required: REQUIRED.includes(name),
    hint: HINTS[name],
  })),
}));

export const DETAIL_FIELD_NAMES = SECTION_FIELDS.flatMap(({ names }) => names);
