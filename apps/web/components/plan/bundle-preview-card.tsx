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
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDownIcon } from "@/components/ui/icons";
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
    <section aria-label="Hasil rencana" className="flex min-h-0 flex-1 flex-col panel-scroll rounded-3xl border bg-muted/45">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-5 pt-5 pb-3 sm:px-6">
        <div className="min-w-0">
          <h2 className="title-md">{planDestinations(plan)}</h2>
          <p className="mt-1 text-[0.9375rem] text-muted-foreground">
            {formatDateRange(plan.startDate, plan.endDate)}, {formatPeople(plan.adults, plan.childAges)}
          </p>
        </div>
        {drafts.length > 1 ? (
          <select
            aria-label="Draf yang dibuka"
            value={plan.id}
            onChange={(event) => onOpenDraft(event.target.value)}
            className="min-h-11 max-w-full cursor-pointer rounded-lg border bg-background px-3 text-[0.9375rem] font-medium sm:max-w-64"
          >
            {drafts.map(({ id, title, total }) => (
              <option key={id} value={id}>
                {title} ({formatRupiah(total)})
              </option>
            ))}
          </select>
        ) : null}
      </div>

      <Collapsible defaultOpen className="px-5 pb-4 sm:px-6">
        <CollapsibleTrigger className="group flex min-h-11 w-full items-center justify-between rounded-xl px-2 text-[0.9375rem] font-medium text-muted-foreground hover:bg-background/70 hover:text-foreground">
          <span>Visual peta rute</span>
          <ChevronDownIcon
            size={16}
            className="transition-transform group-data-[state=open]:rotate-180"
          />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-2">
          <RouteMap
            cities={planCities(plan)}
            legs={mapLegs(plan)}
            items={plan.items.filter(isCurrent)}
            className="h-48 w-full rounded-2xl border border-coast/60"
          />
        </CollapsibleContent>
      </Collapsible>

      <ul className="grid shrink-0 grid-cols-1 gap-3.5 px-5 pb-5 sm:px-6">
        {plan.items.filter(isCurrent).map((item) => (
          <li key={item.id} className="flex flex-col overflow-hidden rounded-2xl border bg-card">
            <ItemArt item={item} className="h-20 w-full" />
            <div className="flex flex-1 flex-col gap-0.5 px-4 pt-3.5 pb-2.5">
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
                    className="-mr-2 min-h-11 rounded-lg px-2 text-[0.9375rem] font-semibold text-primary hover:bg-muted hover:text-foreground"
                  >
                    Ganti
                  </button>
                ) : null}
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="sticky bottom-0 z-10 mt-auto flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-b-3xl border-t bg-card px-5 py-4 sm:px-6">
        <div aria-live="polite">
          <p className="figures text-[1.75rem] leading-tight font-semibold">{formatRupiah(plan.total)}</p>
          <p className="text-[0.9375rem] text-muted-foreground">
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
