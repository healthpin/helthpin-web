"use client";

import { useTransition } from "react";

import { Button } from "@/components/ui/Button";
import { AlertIcon } from "@/components/ui/icons";

import { returnToSuperAdminAction } from "../actions/loginAsActions";

/** On every page while a Super Admin works as a Main Admin. Stays below the sticky header. */
export function ImpersonationBanner({ name }: { name: string }) {
  const [isPending, startTransition] = useTransition();
  return (
    <div
      role="status"
      className="sticky top-[72px] z-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-amber-300 bg-amber-100 px-4 py-2.5 text-sm text-amber-950 sm:px-7 lg:px-10"
    >
      <p className="flex min-w-0 items-start gap-2.5">
        <AlertIcon className="mt-px shrink-0" width={18} height={18} aria-hidden="true" />
        <span className="min-w-0 break-words">
          You are currently accessing HealthPin as <strong>{name}</strong>
        </span>
      </p>
      <Button size="sm" onClick={() => startTransition(() => returnToSuperAdminAction())} isLoading={isPending}>
        Return to Super Admin
      </Button>
    </div>
  );
}
