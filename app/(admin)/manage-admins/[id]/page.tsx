import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AccountControls } from "@/components/account/AccountControls";
import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card } from "@/components/ui/Card";
import { DetailItem } from "@/components/ui/DetailItem";
import { EmptyState } from "@/components/ui/EmptyState";
import { ArrowLeftIcon, BuildingIcon } from "@/components/ui/icons";
import { Pagination } from "@/components/ui/Pagination";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { setMainAdminActiveAction } from "@/features/main-admins/actions/mainAdminActions";
import { getMainAdmin, listMainAdminHospitals } from "@/features/main-admins/api/mainAdminsApi";
import { LoginAsButton } from "@/features/main-admins/components/LoginAsButton";
import { MainAdminFormButton } from "@/features/main-admins/components/MainAdminFormButton";
import { ResetPasswordButton } from "@/features/main-admins/components/ResetPasswordButton";
import { HospitalTable } from "@/features/managed-hospitals/components/HospitalTable";
import { DjangoApiError } from "@/lib/api/django";
import { withAdminToken } from "@/lib/auth/adminRequest";
import { requireSuperAdmin } from "@/lib/auth/session";
import { formatDate, formatDateTime } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Main Admin" };

export default async function MainAdminPage({ params, searchParams }: PageProps<"/manage-admins/[id]">) {
  await requireSuperAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();
  const page = Math.max(1, Math.floor(Number((await searchParams).page)) || 1);

  let admin, hospitals;
  try {
    [admin, hospitals] = await withAdminToken((token) =>
      Promise.all([getMainAdmin(token, id), listMainAdminHospitals(token, id, page)]),
    );
  } catch (error) {
    if (error instanceof DjangoApiError && error.status === 404) notFound();
    throw error;
  }

  return (
    <>
      <Link href="/manage-admins" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline">
        <ArrowLeftIcon width={16} height={16} />
        Back to admins
      </Link>
      <PageHeader
        title={admin.name}
        actions={
          <>
            <ButtonLink href={`/manage-admins/${admin.id}/assign`}>Assign Hospitals</ButtonLink>
            <LoginAsButton admin={admin} />
            <MainAdminFormButton admin={admin} />
            <ResetPasswordButton admin={admin} />
            <AccountControls
              name={admin.name}
              isActive={admin.is_active}
              deactivateNote={`${admin.name} will be signed out and won't be able to sign in. Their hospitals keep working and stay in the Hospital Directory.${admin.hospital_directory_id ? " Its own hospital is also hidden from the app until you activate it again." : ""}`}
              setActive={setMainAdminActiveAction.bind(null, admin.id)}
            />
          </>
        }
      />

      <Card className="p-6">
        <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <DetailItem label="Status"><StatusBadge active={admin.is_active} /></DetailItem>
          <DetailItem label="Login email">{admin.email}</DetailItem>
          <DetailItem label="Mobile number">{admin.mobile_number}</DetailItem>
          <DetailItem label="Hospitals">{`${admin.hospital_count} (${admin.active_hospital_count} active)`}</DetailItem>
          <DetailItem label="Last sign-in">{admin.last_login ? formatDate(admin.last_login) : "Never"}</DetailItem>
          <DetailItem label="Created">{formatDate(admin.created_at)}</DetailItem>
          {admin.hospital_directory_id && (
            <DetailItem label="Hospital account">
              <Link href={`/dashboard/hospital-directory/${admin.hospital_directory_id}`} className="font-medium text-brand hover:underline">
                Open in Hospital Directory
              </Link>
            </DetailItem>
          )}
          <DetailItem label="Password last reset">
            {admin.password_reset_at
              ? `${formatDateTime(admin.password_reset_at)} by ${admin.password_reset_by ?? "a deleted account"}`
              : "Never"}
          </DetailItem>
        </dl>
      </Card>

      <Card className="mt-5 overflow-hidden">
        <h3 className="border-b border-line px-5 py-4 text-base font-semibold text-ink">Hospitals managed by {admin.name}</h3>
        {hospitals.results.length > 0 ? (
          <HospitalTable
            hospitals={hospitals.results}
            hrefFor={(hospital) => `/dashboard/hospital-directory/${hospital.hospital_directory_id}`}
          />
        ) : (
          <EmptyState icon={BuildingIcon} title="No hospitals yet" description="Hospitals this admin adds or is assigned will appear here." />
        )}
      </Card>
      <Pagination
        page={hospitals.page}
        totalPages={hospitals.total_pages}
        totalCount={hospitals.count}
        pageSize={hospitals.page_size}
        hrefForPage={(target) => `/manage-admins/${admin.id}?page=${target}`}
      />
    </>
  );
}
