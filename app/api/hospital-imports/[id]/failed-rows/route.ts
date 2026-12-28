import type { NextRequest } from "next/server";

import { downloadWorkbook } from "@/features/hospital-imports/api/importRoute";
import { failure } from "@/lib/auth/hospitalRoute";

/** Rows that were not imported, with an Error Reason column. */
export async function GET(request: NextRequest, ctx: RouteContext<"/api/hospital-imports/[id]/failed-rows">) {
  const { id } = await ctx.params;
  if (!/^\d{1,12}$/.test(id)) return failure(404, "not_found", "Not found.");
  return downloadWorkbook(request, `${id}/failed-rows/`);
}
