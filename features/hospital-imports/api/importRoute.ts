import "server-only";

import { NextResponse, type NextRequest } from "next/server";

import { accountRoute, failure } from "@/lib/auth/hospitalRoute";
import { serverEnv } from "@/lib/config/env";

const ADMIN_ROLES = ["super_admin", "main_admin"] as const;
const XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

type Forward = (path: string, init?: RequestInit) => Promise<Response>;

/** A Route Handler for either kind of admin, with a way to call Django as them. */
function importRoute(request: NextRequest, handler: (forward: Forward) => Promise<NextResponse>) {
  return accountRoute(request, ADMIN_ROLES, async (accessToken) => {
    try {
      return await handler((path, init) =>
        fetch(`${serverEnv.apiBaseUrl}/hospital-imports/${path}`, {
          ...init,
          headers: { Authorization: `Bearer ${accessToken}` },
          cache: "no-store",
          signal: AbortSignal.timeout(60_000),
        }),
      );
    } catch {
      return failure(502, "network_error", "Can't reach the Health Pin API. Please try again shortly.");
    }
  });
}

async function djangoFailure(response: Response, fallback: string) {
  const data = (await response.json().catch(() => null)) as { code?: string; message?: string } | null;
  return failure(response.status, data?.code ?? "error", data?.message ?? fallback);
}

/** Sends a workbook to Django for checking; answers with the preview's id. */
export function uploadWorkbook(request: NextRequest, file: File) {
  return importRoute(request, async (forward) => {
    const body = new FormData();
    body.set("file", file, file.name);
    const response = await forward("", { method: "POST", body });
    if (!response.ok) return djangoFailure(response, "The file could not be checked. Please try again.");
    const data = (await response.json()) as { hospital_import: { id: number } };
    return NextResponse.json({ success: true, id: data.hospital_import.id }, { status: 201 });
  });
}

/** Passes an Excel file from Django on to the browser. */
export function downloadWorkbook(request: NextRequest, path: string) {
  return importRoute(request, async (forward) => {
    const response = await forward(path);
    if (!response.ok) return djangoFailure(response, "The file could not be downloaded.");
    return new NextResponse(response.body, {
      headers: {
        "Content-Type": XLSX,
        "Content-Disposition": response.headers.get("content-disposition") ?? "attachment",
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  });
}
