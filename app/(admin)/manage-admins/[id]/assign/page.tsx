import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ListFilters, type SelectFilter } from "@/components/filters/ListFilters";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { DetailItem } from "@/components/ui/DetailItem";
import { EmptyState } from "@/components/ui/EmptyState";
import { ArrowLeftIcon, BuildingIcon, ClockIcon, SearchIcon } from "@/components/ui/icons";
import { Pagination } from "@/components/ui/Pagination";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { getDirectoryFilters } from "@/features/hospital-directory/api/directoryApi";
import { getMainAdmin, listAssignableHospitals, listAssignmentHistory, listMainAdmins } from "@/features/main-admins/api/mainAdminsApi";
import { AssignmentHistory } from "@/features/main-admins/components/AssignmentHistory";
import { AssignmentManager } from "@/features/main-admins/components/AssignmentManager";
import type { MainAdmin } from "@/features/main-admins/types/mainAdmin";
import { DjangoApiError } from "@/lib/api/django";
import { withAdminToken } from "@/lib/auth/adminRequest";
import { requireSuperAdmin } from "@/lib/auth/session";
import { pageNumber, queryValue, toQueryString } from "@/lib/forms";
import { cn } from "@/lib/utils/cn";

export const metadata: Metadata = { title: "Assign Hospitals" };

type Query = Awaited<PageProps<"/manage-admins/[id]/assign">["searchParams"]>;

const VIEWS = { "": "All hospitals", assigned: "Currently assigned", history: "History" };

const toOptions = (values: readonly string[]) => values.map((value) => ({ value, label: value }));

async function loadAdmin(id: number): Promise<MainAdmin> {
  if (!Number.isInteger(id) || id < 1) notFound();
  try {
    return await withAdminToken((token) => getMainAdmin(token, id));
  } catch (error) {
    if (error instanceof DjangoApiError && error.status === 404) notFound();
    throw error;
  }
}

export default async function AssignHospitalsPage({ params, searchParams }: PageProps<"/manage-admins/[id]/assign">) {
  await requireSuperAdmin();
  const admin = await loadAdmin(Number((await params).id));
  const query = await searchParams;
  const view = queryValue(query.view);

  return (
    <>
      <Link href={`/manage-admins/${admin.id}`} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline">
        <ArrowLeftIcon width={16} height={16} />
        Back to {admin.name}
      </Link>
      <PageHeader title="Assign Hospitals" description="Choose from every hospital in the Hospital Directory. A hospital has one Main Admin at a time, and you keep access to all of them." />

      <Card className="p-6">
        <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <DetailItem label="Main Admin">{admin.name}</DetailItem>
          <DetailItem label="Email">{admin.email}</DetailItem>
          <DetailItem label="Status"><StatusBadge active={admin.is_active} /></DetailItem>
          <DetailItem label="Total assigned hospitals">{admin.hospital_count.toLocaleString("en-IN")}</DetailItem>
        </dl>
      </Card>

      <nav aria-label="Assignment views" className="mb-3 mt-6 flex flex-wrap gap-1">
        {Object.entries(VIEWS).map(([value, label]) => (
          <Link
            key={value}
            href={`/manage-admins/${admin.id}/assign${value && `?view=${value}`}`}
            aria-current={value === view ? "page" : undefined}
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-medium",
              value === view ? "bg-brand-soft text-brand" : "text-muted hover:bg-surface-low hover:text-ink",
            )}
          >
            {label}
            {value === "assigned" && ` (${admin.hospital_count})`}
          </Link>
        ))}
      </nav>
      {view === "history" ? <History admin={admin} query={query} /> : <Hospitals admin={admin} query={query} onlyAssigned={view === "assigned"} />}
    </>
  );
}

async function Hospitals({ admin, query, onlyAssigned }: { admin: MainAdmin; query: Query; onlyAssigned: boolean }) {
  const filters = {
    search: queryValue(query.search),
    category: queryValue(query.category),
    state: queryValue(query.state),
    district: queryValue(query.district),
    city: queryValue(query.city),
    assignment: onlyAssigned ? "assigned" : queryValue(query.assignment),
  };
  const [data, admins, options] = await withAdminToken((token) =>
    Promise.all([
      listAssignableHospitals(token, admin.id, { ...filters, page: pageNumber(query.page) }),
      listMainAdmins(token, { status: "active", page_size: 100 }),
      getDirectoryFilters(token, filters.state),
    ]),
  );
  const selects: SelectFilter[] = [
    { name: "category", allLabel: "All categories", options: [...toOptions(options.categories), { value: "none", label: "Not specified" }] },
    { name: "state", allLabel: "All states", options: toOptions(options.states), resets: "district" },
    // Hundreds of districts nationwide, so only those of the chosen state are listed.
    { name: "district", allLabel: filters.state ? "All districts" : "Choose a state first", options: toOptions(options.districts), disabled: !filters.state },
  ];
  if (!onlyAssigned) {
    selects.push({
      name: "assignment",
      allLabel: "Any assignment",
      options: [
        { value: "unassigned", label: "Not assigned" },
        { value: "assigned", label: "Assigned here" },
        { value: "others", label: "Other Main Admins" },
      ],
    });
  }
  const isFiltered = Boolean(filters.search || filters.category || filters.state || filters.district || filters.city || (!onlyAssigned && filters.assignment));
  const linkQuery = onlyAssigned ? { ...filters, assignment: "", view: "assigned" } : filters;

  return (
    <>
      {/* No overflow-hidden: it would stop the selection bar from sticking. */}
      <Card>
        <div className="border-b border-line p-4">
          <ListFilters key={String(onlyAssigned)} searchLabel="Search by hospital name" texts={[{ name: "city", label: "City or area" }]} selects={selects} />
        </div>
        {data.results.length > 0 ? (
          <AssignmentManager
            key={String(onlyAssigned)}
            admin={{ id: admin.id, name: admin.name }}
            otherAdmins={admins.results.filter((other) => other.id !== admin.id).map(({ id, name }) => ({ id, name }))}
            hospitals={data.results}
            totalCount={data.count}
            query={filters}
          />
        ) : isFiltered ? (
          <EmptyState icon={SearchIcon} title="No matching hospitals" description="Try another search or clear the filters." />
        ) : (
          <EmptyState
            icon={BuildingIcon}
            title={onlyAssigned ? "No hospitals assigned" : "No hospitals yet"}
            description={onlyAssigned ? "Choose hospitals under All hospitals to assign them." : "Hospitals in the Hospital Directory will appear here."}
          />
        )}
      </Card>
      <Pagination
        page={data.page}
        totalPages={data.total_pages}
        totalCount={data.count}
        pageSize={data.page_size}
        hrefForPage={(page) => `/manage-admins/${admin.id}/assign?${toQueryString({ ...linkQuery, page })}`}
        withJump
      />
    </>
  );
}

async function History({ admin, query }: { admin: MainAdmin; query: Query }) {
  const data = await withAdminToken((token) => listAssignmentHistory(token, admin.id, pageNumber(query.page)));
  return (
    <>
      <Card className="overflow-hidden">
        {data.results.length > 0 ? (
          <AssignmentHistory entries={data.results} />
        ) : (
          <EmptyState icon={ClockIcon} title="No history yet" description="Assignments and removals will be listed here." />
        )}
      </Card>
      <Pagination
        page={data.page}
        totalPages={data.total_pages}
        totalCount={data.count}
        pageSize={data.page_size}
        hrefForPage={(page) => `/manage-admins/${admin.id}/assign?view=history&page=${page}`}
      />
    </>
  );
}
