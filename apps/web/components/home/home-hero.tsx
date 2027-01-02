// Beranda TRAVELWAEEE terhubung langsung ke API sesi, kota, rencana, dan simulasi gangguan backend.
"use client";

import type { PlanItem } from "@buywaee/contracts";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthRequiredCard } from "@/components/auth/auth-required-card";
import { RouteMap } from "@/components/trip/route-map";
import { TicketPassModal } from "@/components/trip/ticket-pass-modal";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  AlertTriangleIcon,
  ArrowRightIcon,
  ClockIcon,
  planItemIcon,
  RefreshIcon,
  SearchIcon,
  SparklesIcon,
  WrenchIcon,
} from "@/components/ui/icons";
import { ProgressRing } from "@/components/ui/progress-ring";
import { Skeleton } from "@/components/ui/skeleton";
import { usePlan } from "@/hooks/use-plan";
import { useSession } from "@/hooks/use-session";
import { isApiClientError, triggerDemoDisrupt } from "@/lib/api-client";
import { formatDateRange, formatRupiah, formatTime, planStatusMeta, travelModeLabel } from "@/lib/format";
import { groupByIsland, planCities } from "@/lib/plan-route";

function conciseLegTitle(item: PlanItem): string {
  if (item.type === "TRANSPORT") {
    const codeMatch = item.title.match(/^([A-Z]{2}\s*\d+)/);
    const opMatch = item.title.match(/\(([^·)]+)/);
    if (codeMatch && opMatch) return `${codeMatch[1]} · ${opMatch[1].trim()}`;
  }
  return item.title.split("(")[0].split("·")[0].trim();
}

export function HomeHero() {
  const router = useRouter();
  const { loading, user, profile, cities, plans, plansStatus, plansError, refreshPlans } = useSession();
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [ticketItem, setTicketItem] = useState<PlanItem | null>(null);
  const [disrupting, setDisrupting] = useState(false);
  const [disruptError, setDisruptError] = useState<string | null>(null);

  const featuredSummary =
    plans.find((p) => p.id === selectedPlanId) ??
    plans.find((p) => p.status === "DISRUPTED") ??
    plans.find((p) => p.status === "ACTIVE") ??
    plans[0];

  const { plan: featured, loading: planLoading, error: planError, reload: reloadPlan } = usePlan(
    featuredSummary?.id,
    Boolean(user && featuredSummary?.id),
  );

  if (loading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-14 w-64 rounded-xl" />
        <div className="grid gap-5 lg:grid-cols-12">
          <Skeleton className="h-[460px] rounded-2xl lg:col-span-8" />
          <Skeleton className="h-[340px] rounded-2xl lg:col-span-4" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="py-8">
        <AuthRequiredCard />
      </div>
    );
  }

  const activeLegs = featured
    ? featured.items.filter((i) => i.status !== "REPLACED" && i.status !== "CANCELED")
    : [];
  const safeLegs = activeLegs.filter((i) => i.status === "ACTIVE").length;
  const outboundLeg = activeLegs.find((i) => i.type === "TRANSPORT" && !i.dependsOnItemId) ?? activeLegs[0];
  const outboundMode = travelModeLabel(outboundLeg?.mode ?? "TRAIN");
  const firstName = (profile?.fullName ?? user.name ?? "Keluarga").split(" ")[0];
  const budgetPct = featured?.budget ? Math.min(100, Math.round((featured.total / featured.budget) * 100)) : 0;

  const triggerDisruption = async (type: "CANCELED" | "DELAYED", delayMinutes?: number) => {
    if (!featured || featured.status !== "ACTIVE" || !outboundLeg || disrupting) return;
    setDisruptError(null);
    setDisrupting(true);
    try {
      const updated = await triggerDemoDisrupt({
        itemId: outboundLeg.id,
        type,
        delayMinutes: type === "DELAYED" ? (delayMinutes ?? 240) : null,
      });
      await refreshPlans();
      router.push(`/trips/${updated.id}/repair?autoRepair=1`);
    } catch (err: unknown) {
      setDisruptError(isApiClientError(err) ? err.message : "Gagal memicu simulasi gangguan.");
      setDisrupting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Baris sambutan & aksi utama */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--ink-1)] sm:text-[28px]">Halo, {firstName}</h1>
          <p className="mt-0.5 text-[13px] text-[var(--ink-3)]">
            {featured?.status === "DISRUPTED"
              ? "Satu jadwal terganggu — pilihan perbaikan siap ditinjau."
              : "Rencana keluarga tersimpan dan dijaga otomatis sampai pulang."}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/plan/new" className="flex-1 sm:flex-initial">
            <Button fullWidth size="md">
              <SparklesIcon size={15} />
              Buat Rencana
            </Button>
          </Link>
          <Link href="/search">
            <Button variant="secondary" size="md">
              <SearchIcon size={15} />
              <span className="hidden sm:inline">Cari Sendiri</span>
              <span className="sm:hidden">Cari</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Pengalih cepat jika ada lebih dari 1 rencana */}
      {plans.length > 1 ? (
        <div className="flex gap-2 overflow-x-auto pb-0.5">
          {plans.map((p) => {
            const active = p.id === featuredSummary?.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPlanId(p.id)}
                className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-3 text-[12px] font-medium transition-colors ${
                  active
                    ? "border-[var(--hairline-earth)] bg-[var(--earth-wash)] text-[var(--ink-1)]"
                    : "btn-secondary-depth text-[var(--ink-2)] hover:text-[var(--ink-1)]"
                }`}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor:
                      p.status === "DISRUPTED"
                        ? "var(--danger-ink)"
                        : p.status === "ACTIVE"
                          ? "var(--safe-ink)"
                          : "var(--earth)",
                  }}
                />
                <span>{p.title}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Tata letak asimetris 8/4 */}
      <div className="grid gap-5 lg:grid-cols-12 lg:items-start">
        <div className="min-w-0 lg:col-span-8">
          {plansStatus === "loading" || planLoading ? (
            <Skeleton className="h-[460px] w-full rounded-2xl" />
          ) : plansStatus === "unavailable" || plansStatus === "error" ? (
            <Card highlighted className="space-y-4 p-5">
              <Alert
                tone={plansStatus === "unavailable" ? "info" : "danger"}
                title={plansStatus === "unavailable" ? "Endpoint Rencana Menunggu Backend" : "Gagal Memuat Rencana"}
              >
                {plansError}
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button size="sm" variant="secondary" onClick={() => void refreshPlans()}>
                    <RefreshIcon size={13} />
                    Coba Muat Ulang
                  </Button>
                  <Link href="/search">
                    <Button size="sm">
                      <SearchIcon size={13} />
                      Buka Cari &amp; Pesan (Aktif)
                    </Button>
                  </Link>
                </div>
              </Alert>
              <RouteMap
                cities={["Jakarta", "Yogyakarta"]}
                status="ACTIVE"
                onSelectHub={(cityId) => router.push(`/search?to=${cityId}`)}
              />
            </Card>
          ) : planError ? (
            <Card className="space-y-4 p-6">
              <Alert tone="danger" title="Gagal Memuat Detail Rencana">
                {planError}
              </Alert>
              <Button size="sm" variant="secondary" onClick={() => void reloadPlan()}>
                <RefreshIcon size={13} />
                Muat Ulang
              </Button>
            </Card>
          ) : featured ? (
            <Card highlighted className="space-y-4 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={planStatusMeta(featured.status).tone}>{planStatusMeta(featured.status).label}</Badge>
                    <span className="tabular text-[12px] text-[var(--ink-3)]">
                      {formatDateRange(featured.startDate, featured.endDate)} ·{" "}
                      {featured.adults + featured.childAges.length} orang
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-[var(--ink-1)] sm:text-xl">{featured.title}</h2>
                </div>

                <Link
                  href={
                    featured.status === "DISRUPTED"
                      ? `/trips/${featured.id}/repair`
                      : featured.status === "DRAFT"
                        ? `/trips/${featured.id}/confirm?mode=pay`
                        : `/trips/${featured.id}`
                  }
                >
                  <Button variant={featured.status === "DISRUPTED" ? "danger" : "secondary"} size="sm">
                    {featured.status === "DISRUPTED"
                      ? "Lihat Perbaikan"
                      : featured.status === "DRAFT"
                        ? "Bayar PIN"
                        : "Detail"}
                    <ArrowRightIcon size={13} />
                  </Button>
                </Link>
              </div>

              <RouteMap
                cities={planCities(featured)}
                status={featured.status}
                departAt={outboundLeg?.startAt}
                arriveAt={outboundLeg?.endAt}
                onSelectHub={(cityId) => router.push(`/plan/new?to=${cityId}`)}
              />

              <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
                {activeLegs.slice(0, 4).map((item) => {
                  const Icon = planItemIcon(item);
                  const dotColor =
                    item.status === "DISRUPTED"
                      ? "var(--danger-ink)"
                      : item.status === "AFFECTED"
                        ? "var(--warn-ink)"
                        : "var(--safe-ink)";

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTicketItem(item)}
                      className="surface-inset group cursor-pointer rounded-xl p-3 text-left transition-[border-color,background-color,transform] duration-150 hover:border-[var(--hairline-earth)] hover:bg-[var(--basalt)] active:scale-[0.98]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--ink-3)]">
                          <Icon size={13} className="text-[var(--earth)]" />
                          {item.type === "TRANSPORT"
                            ? `Ke ${item.city}`
                            : item.type === "HOTEL"
                              ? `Hotel ${item.city}`
                              : `Wisata ${item.city}`}
                        </span>
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: dotColor }}
                          aria-label={item.status}
                        />
                      </div>
                      <p className="mt-2 truncate text-[13px] font-semibold text-[var(--ink-1)]">
                        {conciseLegTitle(item)}
                      </p>
                      <div className="tabular mt-1.5 flex items-center justify-between border-t border-dashed border-[var(--hairline)] pt-1.5 font-mono text-[11px] text-[var(--ink-3)]">
                        <span>{formatTime(item.startAt)}</span>
                        <span className="text-[var(--earth-bright)] group-hover:underline">
                          {item.bookingCode ?? "DRAF"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
              {activeLegs.length > 4 ? (
                <Link
                  href={`/trips/${featured.id}`}
                  className="inline-block text-[12px] font-medium text-[var(--earth-bright)] hover:underline"
                >
                  Lihat {activeLegs.length - 4} pesanan berikutnya →
                </Link>
              ) : null}
            </Card>
          ) : (
            <Card className="space-y-4 p-8 text-center">
              <h2 className="text-lg font-bold text-[var(--ink-1)]">Belum Ada Rencana Tersimpan</h2>
              <p className="mx-auto max-w-md text-[13px] text-[var(--ink-3)]">
                Susun 1 bundle keluarga bersama agen AI atau pilih sendiri dari katalog transportasi, hotel, dan wisata.
              </p>
              <div className="flex justify-center gap-2">
                <Link href="/plan/new">
                  <Button>
                    <SparklesIcon size={14} />
                    Buat Rencana
                  </Button>
                </Link>
                <Link href="/search">
                  <Button variant="secondary">
                    <SearchIcon size={14} />
                    Cari &amp; Pesan
                  </Button>
                </Link>
              </div>
            </Card>
          )}
        </div>

        {/* Rel kanan 4 kolom */}
        <div className="min-w-0 space-y-5 lg:col-span-4">
          {featured ? (
            <Card elevated className="space-y-4 p-5">
              <ProgressRing
                value={safeLegs}
                max={Math.max(1, activeLegs.length)}
                size={54}
                tone={featured.status === "DISRUPTED" ? "danger" : "safe"}
                label={
                  featured.status === "DISRUPTED"
                    ? "Gangguan Terdeteksi"
                    : `${safeLegs} dari ${activeLegs.length} Pesanan Aman`
                }
                sublabel={featured.status === "DISRUPTED" ? "Pilih perbaikan untuk memulihkan" : "Semua jadwal saling cocok"}
              />

              <div className="surface-inset space-y-2 rounded-xl p-3.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[11px] text-[var(--ink-3)]">Total Bundle</span>
                  <span className="tabular font-mono text-[15px] font-bold text-[var(--ink-1)]">
                    {formatRupiah(featured.total)}
                  </span>
                </div>
                {featured.budget ? (
                  <>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[rgba(255,255,255,0.06)]">
                      <div className="h-full rounded-full bg-[var(--earth)]" style={{ width: `${budgetPct}%` }} />
                    </div>
                    <div className="tabular flex items-center justify-between text-[11px] text-[var(--ink-3)]">
                      <span>Budget {formatRupiah(featured.budget)}</span>
                      <span className="text-[var(--safe-ink)]">
                        Sisa {formatRupiah(Math.max(0, featured.budget - featured.total))}
                      </span>
                    </div>
                  </>
                ) : null}
              </div>

              <div className="space-y-2 border-t border-[var(--hairline)] pt-4">
                <p className="text-[11px] font-medium text-[var(--ink-3)]">Simulasi Gangguan</p>
                {disruptError ? <Alert tone="danger">{disruptError}</Alert> : null}
                {featured.status === "DISRUPTED" ? (
                  <Link href={`/trips/${featured.id}/repair`} className="block">
                    <Button variant="danger" fullWidth>
                      <WrenchIcon size={14} />
                      Buka Pilihan Perbaikan
                    </Button>
                  </Link>
                ) : (
                  <div className="grid gap-2">
                    <Button
                      variant="danger"
                      fullWidth
                      disabled={featured.status !== "ACTIVE" || disrupting || !outboundLeg}
                      onClick={() => void triggerDisruption("CANCELED")}
                    >
                      <AlertTriangleIcon size={14} />
                      {disrupting ? "Memicu gangguan…" : `${outboundMode} Pergi Dibatalkan`}
                    </Button>
                    <Button
                      variant="secondary"
                      fullWidth
                      disabled={featured.status !== "ACTIVE" || disrupting || !outboundLeg}
                      onClick={() => void triggerDisruption("DELAYED", 240)}
                    >
                      <ClockIcon size={14} />
                      {outboundMode} Terlambat 4 Jam
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          ) : null}

          <Card className="space-y-3 p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-[13px] font-semibold text-[var(--ink-1)]">Tujuan Tersedia</h2>
              <Link href="/search" className="text-[12px] font-medium text-[var(--earth-bright)] hover:underline">
                Cari katalog →
              </Link>
            </div>
            {cities.length === 0 ? (
              <p className="text-[12px] text-[var(--ink-3)]">Daftar kota dari server belum tersedia.</p>
            ) : (
              groupByIsland(cities).map(([island, members]) => (
                <div key={island} className="space-y-1.5">
                  <h3 className="text-[11px] font-medium text-[var(--ink-3)]">{island}</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {members.map((city) => (
                      <Link
                        key={city.id}
                        href={`/plan/new?to=${city.id}`}
                        className="btn-secondary-depth inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[12px] font-medium text-[var(--ink-1)] transition-transform active:scale-[0.98]"
                      >
                        <span className="font-mono text-[10px] text-[var(--earth-bright)]">{city.code}</span>
                        <span>{city.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              ))
            )}
          </Card>
        </div>
      </div>

      <TicketPassModal plan={featured ?? null} item={ticketItem} onClose={() => setTicketItem(null)} />
    </div>
  );
}
