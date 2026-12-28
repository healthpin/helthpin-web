import type { NextRequest } from "next/server";

import { downloadWorkbook } from "@/features/hospital-imports/api/importRoute";

/** Download Excel Template. */
export function GET(request: NextRequest) {
  return downloadWorkbook(request, "template/");
}
