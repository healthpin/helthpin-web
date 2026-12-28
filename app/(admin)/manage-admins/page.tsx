import type { Metadata } from "next";

import { ListFilters } from "@/components/filters/ListFilters";
import { STATUS_FILTER } from "@/components/filters/statusFilter";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { SearchIcon, ShieldIcon } from "@/components/ui/icons";
import { Pagination } from "@/components/ui/Pagination";
import { listMainAdmins } from "@/features/main-admins/api/mainAdminsApi";
import { MainAdminFormButton } from "@/features/main-admins/components/MainAdminFormButton";
import { MainAdminTable } from "@/features/main-admins/components/MainAdminTable";
import { withAdminToken } from "@/lib/auth/adminRequest";
import { requireSuperAdmin } from "@/lib/auth/session";
import { queryValue, toQueryString } from "@/lib/forms";

export const metadata: Metadata = { title: "Manage Admins" };

export default async function ManageAdminsPage({ searchParams }: PageProps<"/manage-admins">) {
  await requireSuperAdmin();
  const params = await searchParams;
  const filters = { search: queryValue(params.search), status: queryValue(params.status) };
  const page = Math.max(1, Math.floor(Number(params.page)) || 1);
  const data = await withAdminToken((token) => listMainAdmins(token, { ...filters, page }));

  return (
    <>
      <PageHeader
        title="Manage Admins"
        description="Main Admins manage only the hospitals they added or you assigned to them."
        actions={<MainAdminFormButton />}
      />
      <Card className="overflow-hidden">
        <div className="border-b border-line p-4">
          <ListFilters searchLabel="Search name, email or mobile" selects={[STATUS_FILTER]} />
        </div>
        {data.results.length > 0 ? (
          <MainAdminTable admins={data.results} />
        ) : filters.search || filters.status ? (
          <EmptyState icon={SearchIcon} title="No matching admins" description="Try another search or clear the filters." />
        ) : (
          <EmptyState icon={ShieldIcon} title="No Main Admins yet" description="Create one to let them add and manage hospitals." />
        )}
      </Card>
      <Pagination
        page={data.page}
        totalPages={data.total_pages}
        totalCount={data.count}
        pageSize={data.page_size}
        hrefForPage={(target) => `/manage-admins?${toQueryString({ ...filters, page: target })}`}
      />
    </>
  );
}
