import type { Metadata } from "next";

import { ListFilters } from "@/components/filters/ListFilters";
import { HOSPITAL_STATUS_FILTER } from "@/components/filters/statusFilter";
import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { BuildingIcon, PlusIcon, SearchIcon } from "@/components/ui/icons";
import { Pagination } from "@/components/ui/Pagination";
import { listHospitals } from "@/features/managed-hospitals/api/managedHospitalsApi";
import { HospitalTable, managedHospitalHref } from "@/features/managed-hospitals/components/HospitalTable";
import { PARTNER_CATEGORIES } from "@/features/partners/validation";
import { withMainAdminToken } from "@/lib/auth/mainAdminRequest";
import { requireMainAdmin } from "@/lib/auth/session";
import { queryValue, toQueryString } from "@/lib/forms";

export const metadata: Metadata = { title: "My Hospitals" };

const BASE = "/main-admin/hospitals";
const toOptions = (values: readonly string[]) => values.map((value) => ({ value, label: value }));

export default async function MyHospitalsPage({ searchParams }: PageProps<"/main-admin/hospitals">) {
  await requireMainAdmin();
  const params = await searchParams;
  const filters = {
    search: queryValue(params.search),
    status: queryValue(params.status),
    category: queryValue(params.category),
    state: queryValue(params.state),
  };
  const page = Math.max(1, Math.floor(Number(params.page)) || 1);
  const data = await withMainAdminToken((token) => listHospitals(token, { ...filters, page }));

  return (
    <>
      <PageHeader
        title="My Hospitals"
        description="Hospitals you added or that were assigned to you."
        actions={
          <ButtonLink href={`${BASE}/new`}>
            <PlusIcon width={18} height={18} />
            Add hospital
          </ButtonLink>
        }
      />
      <Card className="overflow-hidden">
        <div className="border-b border-line p-4">
          <ListFilters
            searchLabel="Search name, district, pincode or email"
            selects={[
              HOSPITAL_STATUS_FILTER,
              { name: "category", allLabel: "All types", options: toOptions(PARTNER_CATEGORIES) },
              { name: "state", allLabel: "All states", options: toOptions(data.states ?? []) },
            ]}
          />
        </div>
        {data.results.length > 0 ? (
          <HospitalTable hospitals={data.results} hrefFor={managedHospitalHref} />
        ) : Object.values(filters).some(Boolean) ? (
          <EmptyState icon={SearchIcon} title="No matching hospitals" description="Try another search or clear the filters." />
        ) : (
          <EmptyState icon={BuildingIcon} title="No hospitals yet" description="Hospitals you add or are assigned will appear here." />
        )}
      </Card>
      <Pagination
        page={data.page}
        totalPages={data.total_pages}
        totalCount={data.count}
        pageSize={data.page_size}
        hrefForPage={(target) => `${BASE}?${toQueryString({ ...filters, page: target })}`}
      />
    </>
  );
}
