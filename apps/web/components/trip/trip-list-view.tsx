// Daftar Perjalanan Saya terhubung langsung ke GET /api/plans dengan status muat, kosong, dan galat.
"use client";

import Link from "next/link";
import { AuthRequiredCard } from "@/components/auth/auth-required-card";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRightIcon, LockIcon, RefreshIcon, SearchIcon, SparklesIcon, WrenchIcon } from "@/components/ui/icons";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/hooks/use-session";
import { formatDateRange, formatRupiah, planStatusMeta } from "@/lib/format";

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
