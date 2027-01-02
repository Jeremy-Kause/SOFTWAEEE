// Semua tiket satu perjalanan, siap dicetak atau ditunjukkan.
"use client";

import { PageBand } from "@/components/layout/page-band";
import { PlanLoading, PlanStatusPage } from "@/components/trip/plan-status-page";
import { TicketCard } from "@/components/trip/ticket-card";
import { Button } from "@/components/ui/button";
import { usePlan } from "@/hooks/use-plan";
import { PHOTOS } from "@/lib/artwork";
import { formatDateRange, formatPeople } from "@/lib/format";
import { isCurrent, planDestinations } from "@/lib/plan-items";

export function TicketsView({ planId }: { planId: string }) {
  const { plan, error } = usePlan(planId);

  if (error) return <PlanStatusPage title="Tiket" message={error} />;
  if (!plan) return <PlanLoading />;
  if (plan.status === "DRAFT") {
    return (
      <PlanStatusPage
        title="Belum ada tiket"
        message="Tiketnya keluar setelah rencana ini disetujui dan dibayar."
        action={{ href: `/trips/${planId}/confirm`, label: "Setujui rencana" }}
      />
    );
  }

  return (
    <>
      <PageBand
        photo={PHOTOS.islands}
        title={`Tiket ${planDestinations(plan)}`}
        subtitle={`${formatDateRange(plan.startDate, plan.endDate)}, ${formatPeople(plan.adults, plan.childAges)}`}
        back={{ href: `/trips/${planId}`, label: "Detail perjalanan" }}
      />
      <main className="mx-auto w-full max-w-312 flex-1 space-y-6 px-6 py-12">
        <ul className="grid gap-6 md:grid-cols-2">
          {plan.items.filter(isCurrent).map((item) => (
            <li key={item.id} className="break-inside-avoid">
              <TicketCard plan={plan} item={item} />
            </li>
          ))}
        </ul>
        <Button variant="outline" onClick={() => window.print()} className="print:hidden">
          Cetak tiket
        </Button>
      </main>
    </>
  );
}
