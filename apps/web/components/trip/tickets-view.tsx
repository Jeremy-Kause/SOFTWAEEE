// Semua tiket satu perjalanan per pesanan, satu lembar per orang, siap dicetak atau ditunjukkan.
"use client";

import { PageBand } from "@/components/layout/page-band";
import { ItemTickets } from "@/components/trip/item-tickets";
import { PlanLoading, PlanStatusPage } from "@/components/trip/plan-status-page";
import { Button } from "@/components/ui/button";
import { usePlan } from "@/hooks/use-plan";
import { PHOTOS } from "@/lib/artwork";
import { formatDateRange, formatPeople, itemName, itemSchedule } from "@/lib/format";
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
      <main className="mx-auto w-full max-w-312 flex-1 space-y-10 px-6 py-12">
        {plan.items.filter(isCurrent).map((item) => (
          <section key={item.id} aria-labelledby={`tiket-${item.id}`} className="space-y-4">
            <div>
              <h2 id={`tiket-${item.id}`} className="title-md">
                {itemName(item)}
              </h2>
              <p className="text-muted-foreground">{itemSchedule(item)}</p>
            </div>
            <ItemTickets item={item} passengers={plan.passengers} className="lg:grid-cols-2" />
          </section>
        ))}
        <Button variant="outline" onClick={() => window.print()} className="print:hidden">
          Cetak tiket
        </Button>
      </main>
    </>
  );
}
