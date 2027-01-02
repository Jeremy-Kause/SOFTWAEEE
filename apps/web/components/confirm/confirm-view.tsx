// Halaman Konfirmasi & PIN dengan guard status rencana, hitung mundur tahan kursi 15 menit, dan persetujuan nyata.
"use client";

import { pinSchema, type Plan } from "@buywaee/contracts";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AuthRequiredCard } from "@/components/auth/auth-required-card";
import { ConfirmReceiptCard } from "@/components/confirm/confirm-receipt-card";
import { ConfirmSummarySections } from "@/components/confirm/confirm-summary-sections";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeftIcon, CheckCircleIcon, ClockIcon, LockIcon, RefreshIcon } from "@/components/ui/icons";
import { PinInput } from "@/components/ui/pin-input";
import { Skeleton } from "@/components/ui/skeleton";
import { usePlan } from "@/hooks/use-plan";
import { useSession } from "@/hooks/use-session";
import { approveRepairOption, isApiClientError, payPlan, refundPlanItem } from "@/lib/api-client";
import { DEMO_PIN, findDemoAccountByEmail } from "@/lib/demo-accounts";
import { formatCountdown, formatRupiah } from "@/lib/format";

export function ConfirmView({ planId }: { planId: string }) {
  const searchParams = useSearchParams();
  const rawMode = searchParams.get("mode");
  const mode: "pay" | "repair" | "refund" = rawMode === "repair" || rawMode === "refund" ? rawMode : "pay";
  const optionId = searchParams.get("optionId") ?? "";

  const { loading: sessionLoading, user, profile, refreshProfile, refreshPlans } = useSession();
  const { plan, loading, error, unavailable, reload } = usePlan(planId, Boolean(user));

  const [passengerDrafts, setPassengerDrafts] = useState<Array<{ fullName: string; age: string }> | null>(null);
  const [pin, setPin] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [pinLocked, setPinLocked] = useState(false);
  const [expiredNotice, setExpiredNotice] = useState(false);
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [pinError, setPinError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{ message: string; plan: Plan; balanceAfter: number } | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mode !== "repair") return;
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [mode]);

  const buildDefaultPassengers = (): Array<{ fullName: string; age: string }> => {
    if (!plan) return [];
    const expectedCount = Math.max(1, plan.adults + plan.childAges.length);
    const seedFamily = findDemoAccountByEmail(user?.email)?.family ?? [];
    const hasPlanPassengers = plan.passengers.length > 0;
    const source = hasPlanPassengers ? plan.passengers : seedFamily;
    return Array.from({ length: expectedCount }, (_, idx) => {
      const fullName =
        source[idx]?.fullName ?? (idx === 0 && profile?.fullName ? profile.fullName : `Penumpang ${idx + 1}`);
      let age: number;
      if (hasPlanPassengers && source[idx]) {
        age = source[idx].age;
      } else if (idx < plan.adults) {
        const seedAge = seedFamily[idx]?.age;
        age = seedAge !== undefined && seedAge >= 18 ? seedAge : 34;
      } else {
        age = plan.childAges[idx - plan.adults] ?? 7;
      }
      return { fullName, age: String(age) };
    });
  };

  const passengers = passengerDrafts ?? buildDefaultPassengers();

  if (sessionLoading || loading) {
    return (
      <div className="mx-auto max-w-5xl space-y-5">
        <Skeleton className="h-10 w-48 rounded-xl" />
        <div className="grid gap-5 lg:grid-cols-12">
          <Skeleton className="h-[360px] rounded-2xl lg:col-span-7" />
          <Skeleton className="h-[320px] rounded-2xl lg:col-span-5" />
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

  const balance = profile?.balance ?? 0;

  if (receipt) {
    return (
      <ConfirmReceiptCard
        message={receipt.message}
        plan={receipt.plan}
        remainingBalance={profile?.balance ?? receipt.balanceAfter}
      />
    );
  }

  if (error || !plan) {
    return (
      <Card className="space-y-4 p-8 text-center">
        <Alert tone={unavailable ? "info" : "danger"} title="Rencana Tidak Dapat Dimuat">
          {error ?? "Rencana tidak ditemukan."}
        </Alert>
        <div className="flex justify-center gap-2">
          <Button variant="secondary" onClick={() => void reload()}>
            <RefreshIcon size={14} />
            Coba Lagi
          </Button>
          <Link href="/trips">
            <Button>Kembali ke Perjalanan Saya</Button>
          </Link>
        </div>
      </Card>
    );
  }

  // Guard status: hindari tampilan form PIN untuk rencana yang statusnya tidak cocok
  if (mode === "pay" && plan.status !== "DRAFT") {
    return (
      <Card className="mx-auto max-w-lg space-y-4 p-8 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--safe-line)] bg-[var(--safe-wash)] text-[var(--safe-ink)]">
          <CheckCircleIcon size={20} />
        </div>
        <h1 className="text-lg font-bold text-[var(--ink-1)]">Rencana Sudah Dibayar</h1>
        <p className="text-[13px] text-[var(--ink-3)]">
          Rencana ini tidak lagi berstatus draf dan sedang dijaga sistem.
        </p>
        <Link href={`/trips/${plan.id}`}>
          <Button>Buka Detail Perjalanan</Button>
        </Link>
      </Card>
    );
  }

  if ((mode === "repair" || mode === "refund") && plan.status !== "DISRUPTED") {
    return (
      <Card className="mx-auto max-w-lg space-y-4 p-8 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--safe-line)] bg-[var(--safe-wash)] text-[var(--safe-ink)]">
          <CheckCircleIcon size={20} />
        </div>
        <h1 className="text-lg font-bold text-[var(--ink-1)]">Tidak Ada Gangguan Aktif</h1>
        <p className="text-[13px] text-[var(--ink-3)]">Seluruh pesanan pada rencana ini sudah aman.</p>
        <Link href={`/trips/${plan.id}`}>
          <Button>Buka Detail Perjalanan</Button>
        </Link>
      </Card>
    );
  }

  const repairOption = plan.repairOptions.find((o) => o.id === optionId) ?? plan.repairOptions[0];
  const disruptedItem = plan.disruption ? plan.items.find((i) => i.id === plan.disruption?.itemId) ?? null : null;
  const activeItems = plan.items.filter((i) => i.status !== "REPLACED" && i.status !== "CANCELED");
  const changedItemIds = new Set(repairOption?.changes.map((c) => c.itemId) ?? []);
  const untouchedItems = activeItems.filter((i) => !changedItemIds.has(i.id));

  const expiryMs = mode === "repair" && repairOption ? Date.parse(repairOption.expiresAt) : null;
  const holdRemainingSec = expiryMs !== null ? Math.max(0, Math.floor((expiryMs - nowMs) / 1000)) : null;
  const repairExpired = expiredNotice || (holdRemainingSec !== null && holdRemainingSec <= 0);

  const netDelta =
    mode === "pay"
      ? plan.total
      : mode === "repair"
        ? (repairOption?.priceDiff ?? 0)
        : -(disruptedItem?.price ?? 0);

  const projectedBalance = balance - netDelta;

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const errors: string[] = [];
    if (mode === "pay") {
      passengers.forEach((p, idx) => {
        if (!p.fullName.trim()) errors.push(`Nama penumpang ${idx + 1} wajib diisi.`);
        const ageNum = Number(p.age);
        if (!Number.isInteger(ageNum) || ageNum < 0 || ageNum > 120) {
          errors.push(`Usia penumpang ${idx + 1} tidak valid.`);
        }
      });
    }
    if (mode === "repair" && (!repairOption || repairExpired)) {
      errors.push("Pilihan perbaikan sudah habis masa tahannya. Susun ulang pilihan di halaman Perbaikan.");
    }
    if (!pinSchema.safeParse(pin).success) {
      errors.push("Masukkan PIN 6 angka.");
    }

    if (errors.length > 0) {
      setFormErrors(errors);
      setPinError(errors.find((m) => m.includes("PIN")) ?? null);
      window.setTimeout(() => errorSummaryRef.current?.focus(), 0);
      return;
    }

    setFormErrors([]);
    setPinError(null);
    setSubmitting(true);

    try {
      let updatedPlan: Plan;
      let successMessage: string;

      if (mode === "pay") {
        updatedPlan = await payPlan(plan.id, {
          expectedTotal: plan.total,
          pin,
          passengers: passengers.map((p) => ({ fullName: p.fullName.trim(), age: Number(p.age) })),
        });
        successMessage = "Pembayaran simulasi berhasil dan rencana mulai dijaga otomatis.";
      } else if (mode === "repair" && repairOption) {
        updatedPlan = await approveRepairOption(repairOption.id, { pin });
        successMessage = "Semua perubahan perbaikan berhasil diterapkan serentak.";
      } else {
        updatedPlan = await refundPlanItem(plan.id, { pin });
        successMessage = "Dana pesanan terganggu dikembalikan 100% ke saldo simulasi.";
      }

      await Promise.all([refreshProfile(), refreshPlans()]);
      setReceipt({ message: successMessage, plan: updatedPlan, balanceAfter: projectedBalance });
    } catch (err: unknown) {
      setSubmitting(false);
      const message = isApiClientError(err) ? err.message : "Gagal memproses persetujuan.";
      if (isApiClientError(err)) {
        if (err.code === "PIN_LOCKED") {
          setPinLocked(true);
          setPin("");
        } else if (err.code === "PIN_WRONG") {
          setPin("");
        } else if (err.code === "PRICE_CHANGED" || err.code === "INVALID_STATUS") {
          void reload();
        } else if (err.code === "OPTION_EXPIRED") {
          setExpiredNotice(true);
        }
      }
      setPinError(message);
      setFormErrors([message]);
      window.setTimeout(() => errorSummaryRef.current?.focus(), 0);
    }
  };

  const pageTitle =
    mode === "pay"
      ? "Konfirmasi & Bayar"
      : mode === "repair"
        ? "Konfirmasi Perubahan"
        : "Konfirmasi Refund 100%";

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex items-center justify-between gap-2">
        <Link
          href={mode === "repair" || mode === "refund" ? `/trips/${plan.id}/repair` : `/trips/${plan.id}`}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--ink-3)] transition-colors hover:text-[var(--ink-1)]"
        >
          <ArrowLeftIcon size={15} />
          Kembali
        </Link>
        <Badge tone="earth">Persetujuan Keluarga</Badge>
      </div>

      <h1 className="text-2xl font-bold text-[var(--ink-1)]">{pageTitle}</h1>

      {formErrors.length > 0 ? (
        <div
          ref={errorSummaryRef}
          tabIndex={-1}
          role="alert"
          aria-labelledby="confirm-error-summary"
          className="rounded-xl border border-[var(--danger-line)] bg-[var(--danger-wash)] p-4 text-[13px] text-[var(--danger-ink)]"
        >
          <p id="confirm-error-summary" className="font-semibold text-[var(--ink-1)]">
            Periksa kembali:
          </p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[12px]">
            {formErrors.map((err) => (
              <li key={err}>{err}</li>
            ))}
          </ul>
          {repairExpired ? (
            <div className="mt-3">
              <Link href={`/trips/${plan.id}/repair`}>
                <Button size="sm" variant="secondary">
                  Susun Pilihan Baru di Perbaikan
                </Button>
              </Link>
            </div>
          ) : null}
        </div>
      ) : null}

      <form onSubmit={(e) => void handleConfirm(e)} className="grid gap-5 lg:grid-cols-12 lg:items-start">
        <div className="space-y-5 lg:col-span-7">
          <ConfirmSummarySections
            mode={mode}
            activeItems={activeItems}
            passengers={passengers}
            onChangePassenger={(idx, field, value) => {
              const next = [...passengers];
              next[idx] = { ...next[idx], [field]: value };
              setPassengerDrafts(next);
            }}
            repairOption={repairOption}
            untouchedItems={untouchedItems}
            disruptedItem={disruptedItem}
          />
        </div>

        <div className="lg:sticky lg:top-20 lg:col-span-5">
          <Card elevated className="space-y-5 p-5">
            {mode === "repair" && holdRemainingSec !== null ? (
              <div
                className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-[12px] ${
                  repairExpired
                    ? "border-[var(--danger-line)] bg-[var(--danger-wash)] text-[var(--danger-ink)]"
                    : "border-[var(--hairline-earth)] bg-[var(--earth-wash)] text-[var(--earth-bright)]"
                }`}
              >
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <ClockIcon size={13} />
                  Batas tahan kursi
                </span>
                <span className="tabular font-mono font-bold">
                  {repairExpired ? "Habis" : formatCountdown(holdRemainingSec)}
                </span>
              </div>
            ) : null}

            <div className="surface-inset space-y-2.5 rounded-xl p-4 text-[13px]">
              <div className="flex items-center justify-between">
                <span className="text-[var(--ink-3)]">Saldo Saat Ini</span>
                <span className="tabular font-mono font-medium text-[var(--ink-1)]">{formatRupiah(balance)}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[var(--ink-3)]">
                  {netDelta > 0 ? "Dibayar" : netDelta < 0 ? "Kembali ke Saldo" : "Selisih"}
                </span>
                <span
                  className={`tabular font-mono font-semibold ${
                    netDelta < 0
                      ? "text-[var(--safe-ink)]"
                      : netDelta === 0
                        ? "text-[var(--earth-bright)]"
                        : "text-[var(--ink-1)]"
                  }`}
                >
                  {netDelta > 0
                    ? `-${formatRupiah(netDelta)}`
                    : netDelta < 0
                      ? `+${formatRupiah(Math.abs(netDelta))}`
                      : "Rp0"}
                </span>
              </div>

              <div className="flex items-baseline justify-between border-t border-[var(--hairline)] pt-2.5">
                <span className="font-medium text-[var(--ink-2)]">Sisa Saldo</span>
                <span
                  className={`tabular font-mono text-lg font-bold ${
                    projectedBalance < 0 ? "text-[var(--danger-ink)]" : "text-[var(--earth-bright)]"
                  }`}
                >
                  {formatRupiah(projectedBalance)}
                </span>
              </div>
            </div>

            <PinInput
              value={pin}
              onChange={setPin}
              disabled={submitting || pinLocked || repairExpired}
              error={pinError ?? undefined}
              demoHint={DEMO_PIN}
            />

            {repairExpired ? (
              <Link href={`/trips/${plan.id}/repair`} className="block">
                <Button fullWidth size="lg" variant="secondary">
                  <RefreshIcon size={15} />
                  Waktu Habis — Cari Pilihan Baru
                </Button>
              </Link>
            ) : (
              <Button
                type="submit"
                fullWidth
                size="lg"
                variant={mode === "refund" ? "danger" : "primary"}
                disabled={submitting || pinLocked || projectedBalance < 0 || (mode === "repair" && !repairOption)}
              >
                <LockIcon size={15} />
                {submitting
                  ? "Memproses…"
                  : mode === "pay"
                    ? `Bayar ${formatRupiah(plan.total)}`
                    : mode === "repair"
                      ? "Setujui & Terapkan"
                      : "Konfirmasi Refund"}
              </Button>
            )}
          </Card>
        </div>
      </form>
    </div>
  );
}
