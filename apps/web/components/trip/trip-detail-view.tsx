// Detail satu perjalanan: urutan per hari, peta, total, penumpang, riwayat, dan simulasi gangguan.
"use client";

import Link from "next/link";
import { PageBand } from "@/components/layout/page-band";
import { DisruptionSimulatorPanel } from "@/components/trip/disruption-simulator-panel";
import { PlanLoading, PlanStatusPage } from "@/components/trip/plan-status-page";
import { RouteMap } from "@/components/trip/route-map";
import { TripTimelineCard } from "@/components/trip/trip-timeline-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { usePlan } from "@/hooks/use-plan";
import { useSession } from "@/hooks/use-session";
import { PHOTOS } from "@/lib/artwork";
import { actorLabel, formatDateRange, formatPeople, formatRupiah, formatShortDateTime, itemName, itemStatusMeta } from "@/lib/format";
import { isCurrent, planDestinations } from "@/lib/plan-items";
import { mapLegs, planCities } from "@/lib/plan-route";

export function TripDetailView({ planId }: { planId: string }) {
  const { plan, error } = usePlan(planId);
  const isFinished = useSession().plans.some(({ id, isFinished }) => id === planId && isFinished);

  if (error) return <PlanStatusPage title="Perjalanan tidak ditemukan" message={error} />;
  if (!plan) return <PlanLoading />;

  const past = plan.items.filter((item) => !isCurrent(item));
  return (
    <>
      <PageBand
        photo={PHOTOS.bromo}
        title={planDestinations(plan)}
        subtitle={`${formatDateRange(plan.startDate, plan.endDate)}, ${formatPeople(plan.adults, plan.childAges)}`}
        back={{ href: "/trips", label: "Perjalanan saya" }}
      />

      {/* Di ponsel berurutan: ringkasan, jadwal, lalu simulasi */}
      <main className="mx-auto grid w-full max-w-312 flex-1 items-start gap-x-14 gap-y-10 px-6 py-12 lg:grid-cols-[minmax(0,1fr)_23rem] lg:grid-rows-[auto_1fr] lg:gap-y-4">
        <aside aria-label="Ringkasan" className="space-y-4 lg:col-start-2">
          <RouteMap
            cities={planCities(plan)}
            legs={mapLegs(plan)}
            items={plan.items.filter(isCurrent)}
            className="h-64 rounded-2xl border border-coast/60"
          />

          {plan.status === "DISRUPTED" ? (
            <Card tone="danger" role="alert" className="space-y-4 p-6">
              <p className="text-xl leading-snug font-semibold tracking-tight">{plan.disruption?.reason}</p>
              <Button asChild className="w-full">
                <Link href={`/trips/${planId}/repair`}>Lihat pilihan pengganti</Link>
              </Button>
            </Card>
          ) : null}

          <Card className="space-y-4 p-6">
            <div>
              <p className="text-muted-foreground">Total</p>
              <p className="figures text-4xl font-semibold">{formatRupiah(plan.total)}</p>
            </div>
            {plan.status === "DRAFT" ? (
              <div className="grid gap-2">
                <Button asChild>
                  <Link href={`/trips/${planId}/confirm`}>Setujui</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href={`/plan/new?plan=${planId}`}>Ubah</Link>
                </Button>
              </div>
            ) : (
              <Button asChild variant="outline" className="w-full">
                <Link href={`/trips/${planId}/tickets`}>Lihat tiket</Link>
              </Button>
            )}
          </Card>
        </aside>

        <div className="space-y-10 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <TripTimelineCard plan={plan} />

          {plan.passengers.length ? (
            <section aria-labelledby="penumpang">
              <h2 id="penumpang" className="title-md mb-3">
                Penumpang
              </h2>
              <ul className="grid gap-x-10 sm:grid-cols-2">
                {plan.passengers.map(({ fullName, age }, index) => (
                  <li key={index} className="flex justify-between gap-4 border-t py-3">
                    {fullName}
                    <span className="text-muted-foreground">{age} tahun</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section aria-labelledby="riwayat">
            <h2 id="riwayat" className="title-md mb-3">
              Riwayat
            </h2>
            <ul>
              {[...plan.history].reverse().map(({ actor, message, createdAt }, index) => (
                <li key={index} className="flex flex-wrap justify-between gap-x-6 border-t py-3">
                  <span>{message}</span>
                  <span className="text-[0.9375rem] text-muted-foreground">
                    {actorLabel(actor)}, {formatShortDateTime(createdAt)}
                  </span>
                </li>
              ))}
            </ul>
            {past.length ? (
              <details className="mt-3">
                <summary className="inline-flex min-h-11 items-center font-semibold text-primary">
                  {past.length} pesanan lama
                </summary>
                <ul>
                  {past.map((item) => (
                    <li key={item.id} className="flex justify-between gap-4 border-t py-3 text-muted-foreground">
                      <span>
                        {itemName(item)}, {itemStatusMeta(item.status).label.toLowerCase()}
                      </span>
                      <s className="figures">{formatRupiah(item.price)}</s>
                    </li>
                  ))}
                </ul>
              </details>
            ) : null}
          </section>
        </div>

        {plan.status === "ACTIVE" && !isFinished ? (
          <div className="lg:col-start-2">
            <DisruptionSimulatorPanel plan={plan} />
          </div>
        ) : null}
      </main>
    </>
  );
}
