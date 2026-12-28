import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card } from "@/components/ui/Card";
import { DetailItem } from "@/components/ui/DetailItem";
import { ArrowLeftIcon } from "@/components/ui/icons";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { HOSPITAL_SECTIONS } from "@/features/managed-hospitals/fields";
import { loadDirectoryHospital } from "@/features/managed-hospitals/loadHospital";
import { requireMainAdmin } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Hospital details" };

/** An assigned hospital that has no login account yet. */
export default async function DirectoryHospitalPage({ params }: PageProps<"/main-admin/hospitals/directory/[id]">) {
  await requireMainAdmin();
  const hospital = await loadDirectoryHospital((await params).id);
  if (hospital.id) redirect(`/main-admin/hospitals/${hospital.id}`);

  return (
    <>
      <Link href="/main-admin/hospitals" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline">
        <ArrowLeftIcon width={16} height={16} />
        Back to my hospitals
      </Link>
      <PageHeader
        title={hospital.name}
        description={[hospital.district, hospital.state].filter(Boolean).join(", ") || undefined}
        actions={<ButtonLink href={`/main-admin/hospitals/new?directory=${hospital.hospital_directory_id}`}>Create login</ButtonLink>}
      />
      <div className="grid gap-5">
        <Card className="p-6">
          <h3 className="mb-4 text-base font-semibold text-ink">Account</h3>
          <dl className="grid gap-5 sm:grid-cols-2">
            <DetailItem label="Status"><StatusBadge active={null} /></DetailItem>
            <DetailItem label="Assigned">{formatDate(hospital.assigned_at)}</DetailItem>
          </dl>
          <p className="mt-4 text-sm text-muted">Create a login so the hospital can sign in. You can edit its details after that.</p>
        </Card>
        {HOSPITAL_SECTIONS.map((section) => (
          <Card key={section.title} className="p-6">
            <h3 className="mb-4 text-base font-semibold text-ink">{section.title}</h3>
            <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {section.fields.map(({ name, label }) => (
                <DetailItem key={name} label={label}>{hospital.details[name]}</DetailItem>
              ))}
            </dl>
          </Card>
        ))}
      </div>
    </>
  );
}
