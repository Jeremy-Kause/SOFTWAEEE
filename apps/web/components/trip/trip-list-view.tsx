// Perjalanan saya: rencana yang belum dan sudah disetujui, beserta tindakan yang cocok dengan statusnya.
"use client";

import Link from "next/link";
import { PageBand } from "@/components/layout/page-band";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/hooks/use-session";
import type { PlanSummary } from "@/lib/api-client";
import { PHOTOS } from "@/lib/artwork";
import { formatDateRange, formatRupiah } from "@/lib/format";

interface Action {
  label: string;
  href: string;
}

// Tindakan utama lebih dulu
function actionsFor({ id, status }: PlanSummary): [Action, Action] {
  const open = { label: "Lihat", href: `/trips/${id}` };
  switch (status) {
    case "DRAFT":
      return [
        { label: "Setujui", href: `/trips/${id}/confirm` },
        { label: "Ubah", href: `/plan/new?plan=${id}` },
      ];
    case "ACTIVE":
      return [open, { label: "Tiket", href: `/trips/${id}/tickets` }];
    case "DISRUPTED":
      return [{ label: "Perbaiki", href: `/trips/${id}/repair` }, open];
  }
}

function TripRow({ plan }: { plan: PlanSummary }) {
  const [main, other] = actionsFor(plan);
  const [route] = plan.title.split(",");
  return (
    <li>
      <Card className="flex flex-wrap items-center gap-x-10 gap-y-5 p-6 sm:p-7">
        <div className="min-w-0 flex-[1_1_16rem]">
          <h3 className="text-[1.75rem] leading-tight tracking-[-0.03em]">{route}</h3>
          <p className="mt-1 text-muted-foreground">{formatDateRange(plan.startDate, plan.endDate)}</p>
          {plan.status === "DISRUPTED" ? <p className="mt-0.5 font-semibold text-destructive">Ada gangguan</p> : null}
        </div>
        <p className="figures text-[1.625rem] font-semibold">{formatRupiah(plan.total)}</p>
        <div className="flex gap-2.5 max-sm:w-full">
          <Button asChild className="max-sm:flex-1">
            <Link href={main.href} aria-label={`${main.label} ${plan.title}`}>
              {main.label}
            </Link>
          </Button>
          <Button asChild variant="outline" className="max-sm:flex-1">
            <Link href={other.href} aria-label={`${other.label} ${plan.title}`}>
              {other.label}
            </Link>
          </Button>
        </div>
      </Card>
    </li>
  );
}

export function TripListView() {
  const { profile, plans, plansStatus, plansError, refreshPlans } = useSession();
  const sections = [
    {
      id: "belum",
      title: "Belum disetujui",
      plans: plans.filter(({ status }) => status === "DRAFT"),
      empty: "Tidak ada rencana yang menunggu.",
    },
    {
      id: "sudah",
      title: "Sudah disetujui",
      // Yang terganggu perlu ditangani lebih dulu
      plans: plans
        .filter(({ status }) => status !== "DRAFT")
        .sort((a, b) => Number(b.status === "DISRUPTED") - Number(a.status === "DISRUPTED")),
      empty: "Belum ada perjalanan yang disetujui.",
    },
  ];

  return (
    <>
      <PageBand
        photo={PHOTOS.bay}
        title="Perjalanan saya"
        subtitle={profile ? `Saldo simulasi ${formatRupiah(profile.balance)}` : undefined}
        className="md:pt-10 md:pb-16"
      />
      <main className="mx-auto w-full max-w-312 flex-1 space-y-12 px-6 py-12">
        {plansStatus === "error" ? (
          <Alert tone="danger" title="Perjalanan belum bisa dimuat" className="space-y-3">
            <p>{plansError}</p>
            <Button size="sm" variant="outline" onClick={() => void refreshPlans()}>
              Coba lagi
            </Button>
          </Alert>
        ) : plansStatus !== "ready" && plans.length === 0 ? (
          <div role="status" aria-label="Memuat perjalanan" className="space-y-4">
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </div>
        ) : plans.length === 0 ? (
          <section className="space-y-5">
            <h2 className="title-lg">Belum ada perjalanan</h2>
            <div className="flex flex-wrap gap-2.5">
              <Button asChild>
                <Link href="/plan/new">Susun dengan AI</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/search/trains">Pilih sendiri</Link>
              </Button>
            </div>
          </section>
        ) : (
          sections.map((section) => (
            <section key={section.id} aria-labelledby={section.id} className="space-y-5">
              <h2 id={section.id} className="title-lg">
                {section.title}
              </h2>
              {section.plans.length ? (
                <ul className="space-y-4">
                  {section.plans.map((plan) => (
                    <TripRow key={plan.id} plan={plan} />
                  ))}
                </ul>
              ) : (
                <p className="rounded-xl bg-muted p-5">{section.empty}</p>
              )}
            </section>
          ))
        )}
      </main>
    </>
  );
}
