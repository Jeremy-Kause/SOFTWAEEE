// Manifes 1 bundle berdimensi dengan fitur tukar leg langsung lewat PUT /api/plans/:planId dan katalog nyata.
"use client";

import type { Plan, PlanItem } from "@buywaee/contracts";
import Link from "next/link";
import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  ArrowRightIcon,
  BusIcon,
  HotelIcon,
  LinkChainIcon,
  LockIcon,
  PlaneIcon,
  PlusIcon,
  TicketIcon,
  TrainIcon,
} from "@/components/ui/icons";
import { ProgressRing } from "@/components/ui/progress-ring";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/hooks/use-session";
import { getAttractions, getHotels, getTransports, isApiClientError, updatePlan, type City } from "@/lib/api-client";
import { JAVA_HUBS } from "@/lib/artwork";
import { countBillablePeople, formatDateRange, formatPriceDiff, formatRupiah, formatTimeWib } from "@/lib/format";
import type { PlanItemInput } from "@/lib/search-helpers";

interface BundlePreviewCardProps {
  plan: Plan;
  onRequestChange?: (prompt: string) => void;
  onPlanUpdated?: (plan: Plan) => void;
  onStartNew?: () => void;
}

interface SwapCandidate {
  refId: string;
  title: string;
  sub: string;
  price: number;
  input: PlanItemInput;
}

function itemIcon(type: PlanItem["type"], title: string) {
  if (type === "HOTEL") return HotelIcon;
  if (type === "ATTRACTION") return TicketIcon;
  if (/pesawat|air|na\s/i.test(title)) return PlaneIcon;
  if (/bus|sinar/i.test(title)) return BusIcon;
  return TrainIcon;
}

function resolveCityId(cityNameOrId: string, cities: City[]): string {
  const lower = cityNameOrId.trim().toLowerCase();
  const match = cities.find((c) => c.id.toLowerCase() === lower || c.name.toLowerCase() === lower);
  return match?.id ?? lower;
}

function itemToInput(item: PlanItem): PlanItemInput {
  if (item.type === "HOTEL") {
    return {
      type: "HOTEL",
      refId: item.refId,
      checkIn: item.startAt.slice(0, 10),
      checkOut: item.endAt.slice(0, 10),
    };
  }
  if (item.type === "ATTRACTION") {
    return { type: "ATTRACTION", refId: item.refId, date: item.startAt.slice(0, 10) };
  }
  return { type: "TRANSPORT", refId: item.refId };
}

export function BundlePreviewCard({ plan, onRequestChange, onPlanUpdated, onStartNew }: BundlePreviewCardProps) {
  const { cities, refreshPlans } = useSession();
  const [swappingItemId, setSwappingItemId] = useState<string | null>(null);
  const [loadingCandidates, setLoadingCandidates] = useState(false);
  const [candidates, setCandidates] = useState<SwapCandidate[]>([]);
  const [swapError, setSwapError] = useState<string | null>(null);
  const [savingSwap, setSavingSwap] = useState(false);

  const toggleSwap = async (item: PlanItem) => {
    if (swappingItemId === item.id) {
      setSwappingItemId(null);
      setCandidates([]);
      setSwapError(null);
      return;
    }

    setSwappingItemId(item.id);
    setCandidates([]);
    setSwapError(null);
    setLoadingCandidates(true);

    const billable = countBillablePeople(plan.adults, plan.childAges);
    const fromId = resolveCityId(plan.from, cities);
    const toId = resolveCityId(plan.to, cities);

    try {
      if (item.type === "TRANSPORT") {
        const isReturn = Boolean(item.dependsOnItemId);
        const list = await getTransports({
          from: isReturn ? toId : fromId,
          to: isReturn ? fromId : toId,
          date: isReturn ? plan.endDate : plan.startDate,
          people: billable,
        });
        setCandidates(
          list.slice(0, 5).map((t) => ({
            refId: t.id,
            title: `${t.code} ${t.operator} · ${t.class}`,
            sub: `${formatTimeWib(t.departAt)}–${formatTimeWib(t.arriveAt)} · sisa ${t.seatsLeft} kursi`,
            price: t.totalPrice,
            input: { type: "TRANSPORT", refId: t.id },
          })),
        );
      } else if (item.type === "HOTEL") {
        const rooms = await getHotels({
          city: toId,
          checkIn: plan.startDate,
          checkOut: plan.endDate,
          people: billable,
        });
        setCandidates(
          rooms.slice(0, 5).map((r) => ({
            refId: r.roomId,
            title: `${r.hotel} · ${r.room}`,
            sub: `Area ${r.area} · ${r.roomsNeeded} kamar`,
            price: r.totalPrice,
            input: { type: "HOTEL", refId: r.roomId, checkIn: plan.startDate, checkOut: plan.endDate },
          })),
        );
      } else {
        const visitDate = item.startAt.slice(0, 10);
        const attractions = await getAttractions({ city: toId, date: visitDate, people: billable });
        setCandidates(
          attractions.slice(0, 5).map((a) => ({
            refId: a.id,
            title: a.name,
            sub: `Buka ${a.openTime}–${a.closeTime} WIB`,
            price: a.totalPrice,
            input: { type: "ATTRACTION", refId: a.id, date: visitDate },
          })),
        );
      }
    } catch (err: unknown) {
      setSwapError(isApiClientError(err) ? err.message : "Gagal memuat alternatif dari katalog.");
    } finally {
      setLoadingCandidates(false);
    }
  };

  const applySwap = async (item: PlanItem, replacement: SwapCandidate) => {
    if (savingSwap) return;
    setSwapError(null);
    setSavingSwap(true);
    try {
      const activeItems = plan.items.filter((i) => i.status !== "REPLACED" && i.status !== "CANCELED");
      const nextInputs = activeItems.map((i) => (i.id === item.id ? replacement.input : itemToInput(i)));
      const updated = await updatePlan(plan.id, { items: nextInputs });
      await refreshPlans();
      onPlanUpdated?.(updated);
      setSwappingItemId(null);
      setCandidates([]);
    } catch (err: unknown) {
      setSwapError(isApiClientError(err) ? err.message : "Gagal memperbarui isi bundle.");
    } finally {
      setSavingSwap(false);
    }
  };

  const billable = countBillablePeople(plan.adults, plan.childAges);
  const remaining = plan.budget ? plan.budget - plan.total : null;
  const fromCode = JAVA_HUBS[plan.from.toLowerCase()]?.code ?? "JKT";
  const toCode = JAVA_HUBS[plan.to.toLowerCase()]?.code ?? "YOG";
  const activeItems = plan.items.filter((i) => i.status !== "REPLACED" && i.status !== "CANCELED");

  return (
    <Card highlighted className="overflow-hidden">
      <div className="border-b border-[var(--hairline)] px-5 py-4">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold tracking-[0.1em] text-[var(--earth-bright)]">
            {fromCode} ⇄ {toCode}
          </span>
          <div className="flex items-center gap-2">
            <Badge tone="earth">{plan.status === "DRAFT" ? "Draf 1 Bundle" : plan.status}</Badge>
            {onStartNew ? (
              <button
                type="button"
                onClick={onStartNew}
                className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-[var(--earth-bright)] hover:underline"
              >
                <PlusIcon size={11} />
                Baru
              </button>
            ) : null}
          </div>
        </div>
        <h3 className="mt-1.5 text-[17px] font-bold text-[var(--ink-1)]">{plan.title}</h3>
        <p className="tabular mt-0.5 text-[12px] text-[var(--ink-3)]">
          {formatDateRange(plan.startDate, plan.endDate)} · {billable} kursi berbayar
        </p>
      </div>

      <div className="space-y-4 p-5">
        {swapError ? <Alert tone="danger">{swapError}</Alert> : null}

        {plan.budget ? (
          <div className="surface-inset rounded-xl p-3.5">
            <ProgressRing
              value={plan.total}
              max={plan.budget}
              size={50}
              tone={plan.total <= plan.budget ? "earth" : "danger"}
              label={formatRupiah(plan.total)}
              sublabel={
                remaining !== null && remaining >= 0
                  ? `Hemat ${formatRupiah(remaining)} dari ${formatRupiah(plan.budget)}`
                  : `Melebihi ${formatRupiah(plan.budget)}`
              }
            />
          </div>
        ) : null}

        <div className="surface-inset divide-y divide-[var(--hairline)] rounded-xl">
          {activeItems.map((item) => {
            const Icon = itemIcon(item.type, item.title);
            const openSwap = swappingItemId === item.id;

            return (
              <div key={item.id} className="px-3.5 py-3">
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex min-w-0 items-start gap-2.5">
                    <Icon size={15} className="mt-0.5 shrink-0 text-[var(--earth)]" />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-[var(--ink-1)]">{item.title}</p>
                      <p className="tabular mt-0.5 font-mono text-[11px] text-[var(--ink-3)]">
                        {formatTimeWib(item.startAt)}–{formatTimeWib(item.endAt)}
                      </p>
                      {item.dependsOnItemId ? (
                        <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-[var(--ink-3)]">
                          <LinkChainIcon size={10} className="text-[var(--earth)]" />
                          Terhubung ke pergi
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="tabular font-mono text-[12px] font-semibold text-[var(--ink-1)]">
                      {formatRupiah(item.price)}
                    </p>
                    {plan.status === "DRAFT" ? (
                      <button
                        type="button"
                        onClick={() => void toggleSwap(item)}
                        className="mt-0.5 cursor-pointer text-[11px] font-medium text-[var(--earth-bright)] hover:underline"
                      >
                        {openSwap ? "Tutup" : "Ganti"}
                      </button>
                    ) : null}
                  </div>
                </div>

                {openSwap ? (
                  <div className="mt-2.5 space-y-1.5 border-t border-[var(--hairline)] pt-2.5">
                    {loadingCandidates ? (
                      <Skeleton className="h-14 w-full rounded-lg" />
                    ) : candidates.length === 0 ? (
                      <p className="text-[11px] text-[var(--ink-3)]">Tidak ada pilihan lain tersedia di katalog.</p>
                    ) : (
                      candidates.map((cand) => {
                        const isSame = cand.refId === item.refId;
                        const diff = cand.price - item.price;
                        return (
                          <button
                            key={cand.refId}
                            type="button"
                            disabled={isSame || savingSwap}
                            onClick={() => void applySwap(item, cand)}
                            className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-[11px] transition-colors disabled:opacity-60 ${
                              isSame
                                ? "border-[var(--hairline-earth)] bg-[var(--earth-wash)] text-[var(--earth-bright)]"
                                : "border-[var(--hairline)] bg-[var(--regolith)] text-[var(--ink-2)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink-1)]"
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="truncate font-medium">{cand.title}</p>
                              <p className="truncate text-[10px] text-[var(--ink-3)]">{cand.sub}</p>
                            </div>
                            <span className="tabular shrink-0 font-mono text-[10px]">
                              {isSame ? "Dipilih" : diff === 0 ? "Sama" : formatPriceDiff(diff)}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>

        {onRequestChange && plan.status === "DRAFT" ? (
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => onRequestChange("Pulangnya sore saja, ganti transportasi pulang ke jadwal lebih akhir.")}
              className="btn-secondary-depth h-8 cursor-pointer rounded-lg px-2.5 text-[11px] font-medium text-[var(--ink-2)] hover:text-[var(--ink-1)]"
            >
              Pulang sore saja
            </button>
            <button
              type="button"
              onClick={() => onRequestChange("Ganti ke bus supaya lebih hemat, budget 6 juta.")}
              className="btn-secondary-depth h-8 cursor-pointer rounded-lg px-2.5 text-[11px] font-medium text-[var(--ink-2)] hover:text-[var(--ink-1)]"
            >
              Coba lebih hemat
            </button>
          </div>
        ) : null}

        {plan.status === "DRAFT" ? (
          <Link href={`/trips/${plan.id}/confirm?mode=pay`} className="block">
            <Button fullWidth size="lg">
              <LockIcon size={15} />
              Lanjut ke Konfirmasi &amp; PIN
              <ArrowRightIcon size={15} />
            </Button>
          </Link>
        ) : (
          <Link href={`/trips/${plan.id}`} className="block">
            <Button fullWidth size="lg" variant="secondary">
              Buka Detail Rencana
              <ArrowRightIcon size={15} />
            </Button>
          </Link>
        )}
      </div>
    </Card>
  );
}
