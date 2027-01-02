// Hasil rancangan: kota tujuan, peta rute, semua pesanan, total, dan tombol setujui.
"use client";

import type { Plan, PlanItem } from "@buywaee/contracts";
import Link from "next/link";
import { useState } from "react";
import { ItemArt } from "@/components/plan/item-art";
import { ItemSchedule } from "@/components/plan/item-schedule";
import { ItemSwapDialog } from "@/components/plan/item-swap-dialog";
import { RouteMap } from "@/components/trip/route-map";
import { Button } from "@/components/ui/button";
import type { PlanSummary } from "@/lib/api-client";
import { formatDateRange, formatPeople, formatRupiah, itemName, itemTypeLabel } from "@/lib/format";
import { isCurrent, planDestinations } from "@/lib/plan-items";
import { mapLegs, planCities } from "@/lib/plan-route";

interface BundlePreviewCardProps {
  plan: Plan;
  drafts: PlanSummary[];
  onOpenDraft: (planId: string) => void;
  onUpdated: (plan: Plan) => void;
}

export function BundlePreviewCard({ plan, drafts, onOpenDraft, onUpdated }: BundlePreviewCardProps) {
  const [swapping, setSwapping] = useState<PlanItem | null>(null);
  const isDraft = plan.status === "DRAFT";
  const left = plan.budget === null ? null : plan.budget - plan.total;

  return (
    <section aria-label="Hasil rencana" className="flex min-h-0 flex-1 flex-col panel-scroll rounded-3xl bg-sea">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 px-6 pt-5 pb-1 sm:px-7">
        <div className="min-w-0">
          <h2 className="title-lg">{planDestinations(plan)}</h2>
          <p className="mt-1 text-[1.0625rem]">
            {formatDateRange(plan.startDate, plan.endDate)}, {formatPeople(plan.adults, plan.childAges)}
          </p>
        </div>
        {drafts.length > 1 ? (
          <select
            aria-label="Draf yang dibuka"
            value={plan.id}
            onChange={(event) => onOpenDraft(event.target.value)}
            className="min-h-11 max-w-full cursor-pointer rounded-lg border bg-background px-3 font-medium sm:max-w-72"
          >
            {drafts.map(({ id, title, total }) => (
              <option key={id} value={id}>
                {title} ({formatRupiah(total)})
              </option>
            ))}
          </select>
        ) : null}
      </div>

      <RouteMap cities={planCities(plan)} legs={mapLegs(plan)} className="min-h-64 flex-[1_1_16rem]" />

      <ul className="grid shrink-0 grid-cols-[repeat(auto-fit,minmax(min(100%,13rem),1fr))] gap-3 px-3 pt-1 pb-4 sm:px-5">
        {plan.items.filter(isCurrent).map((item) => (
          <li key={item.id} className="flex flex-col overflow-hidden rounded-2xl bg-card">
            <ItemArt item={item} className="h-22 w-full" />
            <div className="flex flex-1 flex-col gap-0.5 px-4 pt-3 pb-2">
              <p className="text-sm text-muted-foreground">
                {itemTypeLabel(item)} {item.type === "TRANSPORT" ? "ke" : "di"} {item.city}
              </p>
              <h3 className="text-[1.0625rem] leading-snug tracking-tight">{itemName(item)}</h3>
              <p className="text-[0.9375rem] leading-snug text-muted-foreground">
                <ItemSchedule item={item} />
              </p>
              <div className="mt-auto flex items-center justify-between gap-3 pt-1">
                <span className="figures font-semibold">{formatRupiah(item.price)}</span>
                {isDraft ? (
                  <button
                    type="button"
                    aria-label={`Ganti ${itemName(item)}`}
                    onClick={() => setSwapping(item)}
                    className="-mr-2 min-h-11 rounded-lg px-2 font-semibold text-primary hover:bg-muted hover:text-foreground"
                  >
                    Ganti
                  </button>
                ) : null}
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="sticky bottom-0 z-10 flex shrink-0 flex-wrap items-center justify-between gap-x-5 gap-y-3 rounded-b-3xl border border-sea bg-card px-5 py-4 sm:px-6">
        <div aria-live="polite">
          <p className="figures text-[1.75rem] leading-tight font-semibold">{formatRupiah(plan.total)}</p>
          <p className="text-muted-foreground">
            {left === null ? "" : left >= 0 ? `Sisa budget ${formatRupiah(left)}. ` : `${formatRupiah(-left)} di atas budget. `}
            {isDraft ? "Tersimpan sebagai draf." : ""}
          </p>
        </div>
        <Button asChild className="min-w-36 max-sm:flex-1">
          <Link href={isDraft ? `/trips/${plan.id}/confirm` : `/trips/${plan.id}`}>{isDraft ? "Setujui" : "Lihat perjalanan"}</Link>
        </Button>
      </div>

      <ItemSwapDialog plan={plan} item={swapping} onClose={() => setSwapping(null)} onUpdated={onUpdated} />
    </section>
  );
}
