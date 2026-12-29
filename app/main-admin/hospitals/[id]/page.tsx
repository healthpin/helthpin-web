import type { Metadata } from "next";
import Link from "next/link";

import { AccountControls } from "@/components/account/AccountControls";
import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card } from "@/components/ui/Card";
import { DetailItem } from "@/components/ui/DetailItem";
import { ArrowLeftIcon } from "@/components/ui/icons";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { resetHospitalPasswordAction, setHospitalActiveAction } from "@/features/managed-hospitals/actions/hospitalActions";
import { HOSPITAL_SECTIONS } from "@/features/managed-hospitals/fields";
import { loadHospital } from "@/features/managed-hospitals/loadHospital";
import { requireMainAdmin } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Hospital details" };

export default async function HospitalPage({ params }: PageProps<"/main-admin/hospitals/[id]">) {
  await requireMainAdmin();
  const hospital = await loadHospital((await params).id);

  return (
    <>
      <Link href="/main-admin/hospitals" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline">
        <ArrowLeftIcon width={16} height={16} />
        Back to my hospitals
      </Link>
      <PageHeader
        title={hospital.name}
        description={[hospital.district, hospital.state].filter(Boolean).join(", ") || undefined}
        actions={
          <>
            <ButtonLink href={`/main-admin/hospitals/${hospital.id}/edit`} variant="secondary">
              Edit details
            </ButtonLink>
            {!hospital.is_main_admin && (
              <AccountControls
                name={hospital.name}
                isActive={hospital.is_active}
                deactivateNote={`${hospital.name} will be signed out and won't be able to sign in. Nothing is deleted, and you can activate it again.`}
                setActive={setHospitalActiveAction.bind(null, hospital.id)}
                resetPassword={resetHospitalPasswordAction.bind(null, hospital.id)}
              />
            )}
          </>
        }
      />

      <div className="grid gap-5">
        <Card className="p-6">
          <h3 className="mb-4 text-base font-semibold text-ink">Account</h3>
          <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <DetailItem label="Status"><StatusBadge active={hospital.is_active} /></DetailItem>
            <DetailItem label="Type">{hospital.category}</DetailItem>
            <DetailItem label="Login email">{hospital.is_main_admin ? `${hospital.email}\nYour own login` : hospital.email}</DetailItem>
            <DetailItem label="Added">{formatDate(hospital.created_at)}</DetailItem>
          </dl>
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
