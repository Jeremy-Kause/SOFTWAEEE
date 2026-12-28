// Daftar dan detail Perjalanan Saya terhubung langsung ke GET /api/plans dan GET /api/plans/:planId.
"use client";

import Link from "next/link";
import { AuthRequiredCard } from "@/components/auth/auth-required-card";
import { DisruptionSimulatorPanel } from "@/components/trip/disruption-simulator-panel";
import { JavaCorridorMap } from "@/components/trip/java-corridor-map";
import { TripTimelineCard } from "@/components/trip/trip-timeline-card";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  HistoryIcon,
  LockIcon,
  RefreshIcon,
  SearchIcon,
  SparklesIcon,
  UsersIcon,
  WrenchIcon,
} from "@/components/ui/icons";
import { ProgressRing } from "@/components/ui/progress-ring";
import { Skeleton } from "@/components/ui/skeleton";
import { usePlan } from "@/hooks/use-plan";
import { useSession } from "@/hooks/use-session";
import { actorLabel, formatDateRange, formatRupiah, formatShortDateTime, planStatusMeta } from "@/lib/format";

export function TripListView() {
  const { loading, user, plans, plansStatus, plansError, refreshPlans } = useSession();

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-56 rounded-xl" />
        <Skeleton className="h-28 w-full rounded-2xl" />
        <Skeleton className="h-28 w-full rounded-2xl" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="py-8">
        <AuthRequiredCard
          title="Masuk untuk Melihat Perjalanan"
          description="Daftar rencana dan status penjagaan tersimpan per akun demo di database."
        />
      </div>
    );
  }

  const sorted = [...plans].sort((a, b) => {
    const order = { DISRUPTED: 0, ACTIVE: 1, DRAFT: 2 };
    return order[a.status] - order[b.status];
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--ink-1)]">Perjalanan Saya</h1>
          <p className="mt-0.5 text-[13px] text-[var(--ink-3)]">
            {plansStatus === "loading" ? "Memuat daftar rencana…" : `${plans.length} rencana tersimpan`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="ghost" onClick={() => void refreshPlans()}>
            <RefreshIcon size={13} />
            Muat Ulang
          </Button>
          <Link href="/plan/new">
            <Button size="md">
              <SparklesIcon size={14} />
              Buat Rencana
            </Button>
          </Link>
        </div>
      </div>

      {plansStatus === "loading" ? (
        <div className="space-y-3">
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
        </div>
      ) : plansStatus === "unavailable" || plansStatus === "error" ? (
        <Card className="space-y-4 p-6">
          <Alert
            tone={plansStatus === "unavailable" ? "info" : "danger"}
            title={plansStatus === "unavailable" ? "Endpoint Rencana Belum Aktif" : "Gagal Memuat Perjalanan"}
          >
            {plansError}
          </Alert>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => void refreshPlans()}>
              <RefreshIcon size={13} />
              Coba Lagi
            </Button>
            <Link href="/search">
              <Button size="sm">
                <SearchIcon size={13} />
                Buka Cari &amp; Pesan
              </Button>
            </Link>
          </div>
        </Card>
      ) : sorted.length === 0 ? (
        <Card className="space-y-4 p-8 text-center">
          <p className="text-[15px] font-semibold text-[var(--ink-1)]">Belum ada rencana</p>
          <p className="text-[13px] text-[var(--ink-3)]">
            Buat 1 bundle keluarga lewat agen AI atau susun manual melalui katalog.
          </p>
          <div className="flex justify-center gap-2">
            <Link href="/plan/new">
              <Button>Buat Rencana</Button>
            </Link>
            <Link href="/search">
              <Button variant="secondary">Cari Sendiri</Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {sorted.map((plan) => {
            const meta = planStatusMeta(plan.status);

            return (
              <Card
                key={plan.id}
                highlighted={plan.status === "DISRUPTED"}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-[15px] font-semibold text-[var(--ink-1)]">{plan.title}</h2>
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                  </div>
                  <p className="tabular text-[12px] text-[var(--ink-3)]">
                    {formatDateRange(plan.startDate, plan.endDate)}
                  </p>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-4 border-t border-[var(--hairline)] pt-3 sm:border-t-0 sm:pt-0">
                  <p className="tabular font-mono text-[15px] font-bold text-[var(--ink-1)]">
                    {formatRupiah(plan.total)}
                  </p>
                  <div className="flex items-center gap-2">
                    {plan.status === "DRAFT" ? (
                      <Link href={`/trips/${plan.id}/confirm?mode=pay`}>
                        <Button size="sm">
                          <LockIcon size={13} />
                          Bayar
                        </Button>
                      </Link>
                    ) : plan.status === "DISRUPTED" ? (
                      <Link href={`/trips/${plan.id}/repair`}>
                        <Button size="sm" variant="danger">
                          <WrenchIcon size={13} />
                          Perbaiki
                        </Button>
                      </Link>
                    ) : null}
                    <Link href={`/trips/${plan.id}`}>
                      <Button size="sm" variant="secondary">
                        Detail
                        <ArrowRightIcon size={13} />
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function TripDetailView({ planId }: { planId: string }) {
  const { loading: sessionLoading, user } = useSession();
  const { plan, loading, error, unavailable, reload } = usePlan(planId, Boolean(user));

  if (sessionLoading || loading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-10 w-40 rounded-xl" />
        <Skeleton className="h-[340px] w-full rounded-2xl" />
        <Skeleton className="h-[260px] w-full rounded-2xl" />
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

  if (error || !plan) {
    return (
      <Card className="space-y-4 p-8 text-center">
        <Alert tone={unavailable ? "info" : "danger"} title={unavailable ? "Endpoint Belum Tersedia" : "Rencana Tidak Dapat Dimuat"}>
          {error ?? "Rencana tidak ditemukan."}
        </Alert>
        <div className="flex justify-center gap-2">
          <Button variant="secondary" onClick={() => void reload()}>
            <RefreshIcon size={14} />
            Coba Lagi
          </Button>
          <Link href="/trips">
            <Button>
              <ArrowLeftIcon size={14} />
              Kembali ke Perjalanan Saya
            </Button>
          </Link>
        </div>
      </Card>
    );
  }

  const meta = planStatusMeta(plan.status);
  const activeLegs = plan.items.filter((i) => i.status !== "REPLACED" && i.status !== "CANCELED");
  const outbound = activeLegs.find((i) => i.type === "TRANSPORT" && !i.dependsOnItemId) ?? activeLegs[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/trips"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--ink-3)] transition-colors hover:text-[var(--ink-1)]"
        >
          <ArrowLeftIcon size={15} />
          Perjalanan Saya
        </Link>
        <Badge tone={meta.tone}>{meta.label}</Badge>
      </div>

      <Card highlighted className="space-y-4 p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="tabular text-[12px] text-[var(--ink-3)]">
              {plan.from} → {plan.to} · {formatDateRange(plan.startDate, plan.endDate)}
            </p>
            <h1 className="mt-0.5 text-xl font-bold text-[var(--ink-1)] sm:text-2xl">{plan.title}</h1>
          </div>
          <p className="tabular font-mono text-xl font-bold text-[var(--ink-1)]">{formatRupiah(plan.total)}</p>
        </div>

        <JavaCorridorMap
          compact
          fromCity={plan.from}
          toCity={plan.to}
          status={plan.status}
          departAt={outbound?.startAt}
          arriveAt={outbound?.endAt}
        />
      </Card>

      <div className="grid gap-5 lg:grid-cols-12 lg:items-start">
        <div className="space-y-5 lg:col-span-8">
          <TripTimelineCard plan={plan} />

          <Card className="overflow-hidden">
            <div className="flex items-center gap-2 border-b border-[var(--hairline)] px-5 py-3.5">
              <HistoryIcon size={15} className="text-[var(--earth)]" />
              <h2 className="text-[14px] font-semibold text-[var(--ink-1)]">Riwayat Perubahan</h2>
            </div>
            <div className="divide-y divide-[var(--hairline)]">
              {[...plan.history].reverse().map((event, i) => (
                <div
                  key={`${event.createdAt}-${i}`}
                  className="flex flex-col gap-1 px-5 py-3 text-[12px] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-2">
                    <Badge tone={event.actor === "USER" ? "safe" : event.actor === "AGENT" ? "earth" : "warn"}>
                      {actorLabel(event.actor)}
                    </Badge>
                    <span className="text-[var(--ink-2)]">{event.message}</span>
                  </div>
                  <span className="tabular shrink-0 font-mono text-[11px] text-[var(--ink-4)]">
                    {formatShortDateTime(event.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-5 lg:col-span-4">
          <DisruptionSimulatorPanel plan={plan} />

          {plan.status === "DRAFT" ? (
            <Card highlighted className="space-y-3 p-5">
              <h2 className="text-[14px] font-semibold text-[var(--ink-1)]">Belum Dibayar</h2>
              <Link href={`/trips/${plan.id}/confirm?mode=pay`} className="block">
                <Button fullWidth>
                  <LockIcon size={14} />
                  Lanjut ke Konfirmasi &amp; PIN
                </Button>
              </Link>
            </Card>
          ) : null}

          {plan.budget ? (
            <Card className="p-5">
              <ProgressRing
                value={plan.total}
                max={plan.budget}
                tone={plan.total <= plan.budget ? "earth" : "warn"}
                label={formatRupiah(plan.total)}
                sublabel={`dari budget ${formatRupiah(plan.budget)}`}
              />
            </Card>
          ) : null}

          <Card className="overflow-hidden">
            <div className="flex items-center gap-2 border-b border-[var(--hairline)] px-5 py-3.5">
              <UsersIcon size={15} className="text-[var(--earth)]" />
              <h2 className="text-[14px] font-semibold text-[var(--ink-1)]">Penumpang</h2>
            </div>
            {plan.passengers.length > 0 ? (
              <ul className="divide-y divide-[var(--hairline)]">
                {plan.passengers.map((p, idx) => (
                  <li key={`${p.fullName}-${idx}`} className="flex items-center justify-between px-5 py-2.5 text-[12px]">
                    <span className="font-medium text-[var(--ink-1)]">{p.fullName}</span>
                    <span className="tabular font-mono text-[11px] text-[var(--ink-3)]">{p.age} thn</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-4 text-[12px] text-[var(--ink-3)]">Diisi pada tahap Konfirmasi.</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
