import type { NextRequest } from "next/server";

import { uploadWorkbook } from "@/features/hospital-imports/api/importRoute";
import { failure } from "@/lib/auth/hospitalRoute";

/** Same limit as Django, which checks again; also refused before reading the body. */
const MAX_BYTES = 5 * 1024 * 1024;

/** Upload a hospital workbook to be checked (Server Actions are limited to 1 MB). */
export async function POST(request: NextRequest) {
  const tooLarge = () => failure(413, "file_too_large", "The file is too large. The limit is 5 MB.");
  if (Number(request.headers.get("content-length")) > MAX_BYTES + 10_000) return tooLarge();

  const file = await request.formData().then((data) => data.get("file"), () => null);
  if (!(file instanceof File)) return failure(400, "invalid_request", "Choose an Excel file to upload.");
  if (file.size > MAX_BYTES) return tooLarge();
  return uploadWorkbook(request, file);
}
