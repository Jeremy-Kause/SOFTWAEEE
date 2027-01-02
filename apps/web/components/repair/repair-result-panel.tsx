// Dampak gangguan, peta dengan rute pengganti, dan pilihan perbaikan yang bisa dibandingkan dalam satu layar.
"use client";

import type { Plan } from "@buywaee/contracts";
import Link from "next/link";
import { useState } from "react";
import { AvoidModes } from "@/components/repair/avoid-modes";
import { HoldTimer } from "@/components/repair/hold-timer";
import { ImpactList } from "@/components/repair/impact-list";
import { RepairOptionCard } from "@/components/repair/repair-option-card";
import { RouteMap } from "@/components/trip/route-map";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useNow } from "@/hooks/use-now";
import { useSession } from "@/hooks/use-session";
import { createPlanRepairs, isApiClientError, rejectPlanRepairs } from "@/lib/api-client";
import { MODE_KIND } from "@/lib/catalog-kinds";
import { formatDateRange, formatPeople, formatPriceDiff, itemName, travelModeLabel } from "@/lib/format";
import { isCurrent, planDestinations } from "@/lib/plan-items";
import { cityId, mapLegs, planCities, type MapLeg } from "@/lib/plan-route";
import { modesBetween, type TravelMode } from "@/lib/stations";

interface RepairResultPanelProps {
  plan: Plan;
  working: boolean; // asisten sedang mencari
  onUpdated: (plan: Plan) => void;
}

function delayText(minutes: number): string {
  const [hours, rest] = [Math.floor(minutes / 60), minutes % 60];
  return [hours ? `${hours} jam` : "", rest ? `${rest} menit` : ""].filter(Boolean).join(" ");
}

export function RepairResultPanel({ plan, working, onUpdated }: RepairResultPanelProps) {
  const { cities } = useSession();
  const [chosenId, setChosenId] = useState<string | null>(null);
  const [avoided, setAvoided] = useState<TravelMode[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const now = useNow();

  const disrupted = plan.items.find(({ id }) => id === plan.disruption?.itemId);
  if (!disrupted || !plan.disruption) return null;

  const { type, delayMinutes } = plan.disruption;
  const options = plan.repairOptions;
  const chosen = options.find(({ id }) => id === chosenId) ?? options[0];
  const replacement = chosen?.changes.find(({ action }) => action === "REPLACE");
  const isExpired = chosen ? Date.parse(chosen.expiresAt) <= now : false;
  const modes = modesBetween(cityId(cities, disrupted.fromCity ?? ""), cityId(cities, disrupted.city));
  const searchHref = `/search/${MODE_KIND[modes[0] ?? "TRAIN"]}?replaceFor=${plan.id}`;

  const legs: MapLeg[] = [
    // Yang terlambat ikut bergaris putus kalau penggantinya sudah dipilih
    ...mapLegs(replacement ? { ...plan, disruption: { ...plan.disruption, type: "CANCELED" } } : plan),
    ...(replacement?.mode
      ? [
          {
            from: disrupted.fromCity ?? "",
            to: disrupted.city,
            mode: replacement.mode,
            tone: "primary" as const,
            label: `${travelModeLabel(replacement.mode)} pengganti`,
          },
        ]
      : []),
  ];

  const run = async (task: () => Promise<Plan>, success: string | null): Promise<boolean> => {
    setNotice(null);
    setBusy(true);
    try {
      onUpdated(await task());
      setNotice(success);
      return true;
    } catch (error: unknown) {
      setNotice(isApiClientError(error) ? error.message : "Belum berhasil. Coba lagi.");
      return false;
    } finally {
      setBusy(false);
    }
  };
  const findOptions = async (avoidModes: TravelMode[]) => {
    setAvoided(avoidModes);
    const isFound = await run(() => createPlanRepairs(plan.id, avoidModes.length ? { avoidModes } : {}), null);
    // Pilihan yang lama masih tampil, jadi tandanya ikut kembali
    if (!isFound) setAvoided(avoided);
  };
  const reject = () =>
    run(
      () => rejectPlanRepairs(plan.id),
      "Semua pilihan ditolak. Rencana Anda tidak berubah. Anda bisa menyusun pilihan lagi, mencari sendiri, atau meminta dana kembali.",
    );

  const isSearching = (working || busy) && !options.length;
  return (
    <section aria-label="Pilihan pengganti" className="flex min-h-0 flex-1 flex-col panel-scroll rounded-3xl bg-sea">
      <div className="space-y-3.5 px-5 pt-5 pb-1 sm:px-7">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
          <div>
            <h2 className="title-lg">
              {itemName(disrupted)} {type === "CANCELED" ? "dibatalkan" : `terlambat ${delayText(delayMinutes ?? 0)}`}
            </h2>
            <p className="mt-1 text-[1.0625rem]">
              {planDestinations(plan)}, {formatDateRange(plan.startDate, plan.endDate)}, {formatPeople(plan.adults, plan.childAges)}
            </p>
          </div>
          {replacement && chosen ? <HoldTimer expiresAt={chosen.expiresAt} /> : null}
        </div>

        {/* Setelah pilihannya ada, ruangnya dipakai untuk membandingkan harga */}
        <ImpactList items={plan.items.filter(isCurrent)} withReasons={options.length === 0} />
      </div>

      <RouteMap cities={planCities(plan)} legs={legs} items={plan.items.filter(isCurrent)} className="min-h-60 flex-[1_1_15rem]" />

      <div className="shrink-0 space-y-3 px-3 pt-1 pb-4 sm:px-5">
        {notice ? <Alert tone="warn">{notice}</Alert> : null}

        {options.length ? (
          <>
            {modes.length > 1 ? (
              <AvoidModes modes={modes} avoided={avoided} busy={busy} onChange={(next) => void findOptions(next)} />
            ) : null}
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] gap-3">
              {options.map((option) => (
                <RepairOptionCard
                  key={option.id}
                  option={option}
                  keptName={itemName(disrupted)}
                  budget={plan.budget}
                  selected={option.id === chosen?.id}
                  onSelect={() => setChosenId(option.id)}
                />
              ))}
            </div>
          </>
        ) : isSearching ? (
          <p role="status" className="px-2 py-4 text-[1.0625rem]">
            Sedang mencari pengganti yang jadwalnya cocok.
          </p>
        ) : (
          <div className="px-2 py-2">
            <Button disabled={busy} onClick={() => void findOptions([])}>
              Cari pilihan pengganti
            </Button>
          </div>
        )}
      </div>

      <div className="sticky bottom-0 z-10 mt-auto flex shrink-0 flex-wrap items-center justify-between gap-x-5 gap-y-3 rounded-b-3xl border border-sea bg-card px-5 py-4 sm:px-6">
        <div className="flex flex-wrap gap-x-1 gap-y-1 max-xl:order-last">
          <Button asChild variant="ghost" size="sm" className="px-3">
            <Link href={searchHref}>Cari sendiri</Link>
          </Button>
          <Button asChild variant="ghost" size="sm" className="px-3">
            <Link href={`/trips/${plan.id}/confirm?mode=refund`}>Kembalikan dana</Link>
          </Button>
          {options.length ? (
            <Button variant="ghost" size="sm" disabled={busy} onClick={() => void reject()} className="px-3">
              Tolak semua
            </Button>
          ) : null}
        </div>
        {chosen ? (
          <div className="flex items-center gap-5 max-sm:w-full max-sm:justify-between">
            <p aria-live="polite" className="figures text-lg font-semibold sm:text-2xl">
              {isExpired ? "Waktu tahan habis" : formatPriceDiff(chosen.priceDiff)}
            </p>
            {isExpired ? (
              <Button disabled={busy} onClick={() => void findOptions(avoided)}>
                Cari lagi
              </Button>
            ) : (
              <Button asChild className="min-w-32">
                <Link href={`/trips/${plan.id}/confirm?mode=repair&optionId=${chosen.id}`}>Lanjut</Link>
              </Button>
            )}
          </div>
        ) : null}
      </div>
    </section>
  );
}
