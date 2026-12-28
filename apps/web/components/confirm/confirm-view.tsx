// Halaman Konfirmasi & PIN terhubung langsung ke POST /api/plans/:planId/pay, /api/repairs/:optionId/approve, dan /refund.
"use client";

import type { Plan } from "@buywaee/contracts";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { AuthRequiredCard } from "@/components/auth/auth-required-card";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  LockIcon,
  RefreshIcon,
  ShieldCheckIcon,
  UsersIcon,
} from "@/components/ui/icons";
import { InputField } from "@/components/ui/input";
import { PinInput } from "@/components/ui/pin-input";
import { Skeleton } from "@/components/ui/skeleton";
import { usePlan } from "@/hooks/use-plan";
import { useSession } from "@/hooks/use-session";
import { approveRepairOption, isApiClientError, payPlan, refundPlanItem } from "@/lib/api-client";
import { DEMO_PIN, findDemoAccountByEmail } from "@/lib/demo-accounts";
import { formatPriceDiff, formatRupiah, formatShortDateTime, repairLabelMeta } from "@/lib/format";

export function ConfirmView({ planId }: { planId: string }) {
  const searchParams = useSearchParams();
  const mode = (searchParams.get("mode") ?? "pay") as "pay" | "repair" | "refund";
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
  const [receipt, setReceipt] = useState<{ message: string; plan: Plan } | null>(null);
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  const buildDefaultPassengers = (): Array<{ fullName: string; age: string }> => {
    if (!plan) return [];
    const expectedCount = Math.max(1, plan.adults + plan.childAges.length);
    const seedFamily = findDemoAccountByEmail(user?.email)?.family ?? [];
    const source = plan.passengers.length > 0 ? plan.passengers : seedFamily;
    return Array.from({ length: expectedCount }, (_, idx) => ({
      fullName: source[idx]?.fullName ?? (idx === 0 && profile?.fullName ? profile.fullName : `Penumpang ${idx + 1}`),
      age: String(source[idx]?.age ?? (idx < plan.adults ? 34 : (plan.childAges[idx - plan.adults] ?? 7))),
    }));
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
    const activeReceiptItems = receipt.plan.items.filter((i) => i.status === "ACTIVE");
    return (
      <div className="mx-auto max-w-xl space-y-5">
        <Card highlighted className="space-y-5 p-6">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--safe-line)] bg-[var(--safe-wash)] text-[var(--safe-ink)]">
              <CheckCircleIcon size={22} />
            </span>
            <div>
              <h1 className="text-xl font-bold text-[var(--ink-1)]">Persetujuan Berhasil</h1>
              <p className="mt-1 text-[13px] text-[var(--ink-2)]">{receipt.message}</p>
            </div>
          </div>

          <div className="surface-inset divide-y divide-[var(--hairline)] rounded-xl">
            {activeReceiptItems.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-3 px-4 py-3 text-[12px]">
                <span className="truncate font-medium text-[var(--ink-1)]">{item.title}</span>
                <span className="shrink-0 font-mono font-semibold text-[var(--earth-bright)]">
                  #{item.bookingCode ?? "AKTIF"}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-[var(--hairline)] pt-4 text-[13px]">
            <span className="inline-flex items-center gap-1.5 text-[var(--ink-3)]">
              <ShieldCheckIcon size={15} className="text-[var(--safe-ink)]" />
              Sisa Saldo Simulasi
            </span>
            <span className="tabular font-mono text-base font-bold text-[var(--ink-1)]">{formatRupiah(balance)}</span>
          </div>

          <Link href={`/trips/${receipt.plan.id}`} className="block">
            <Button fullWidth size="lg">
              Buka Perjalanan Saya
              <ArrowRightIcon size={15} />
            </Button>
          </Link>
        </Card>
      </div>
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

  const repairOption = plan.repairOptions.find((o) => o.id === optionId) ?? plan.repairOptions[0];
  const disruptedItem = plan.disruption ? plan.items.find((i) => i.id === plan.disruption?.itemId) : null;
  const activeItems = plan.items.filter((i) => i.status !== "REPLACED" && i.status !== "CANCELED");
  const changedItemIds = new Set(repairOption?.changes.map((c) => c.itemId) ?? []);
  const untouchedItems = activeItems.filter((i) => !changedItemIds.has(i.id));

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
    if (mode === "repair" && !repairOption) {
      errors.push("Pilihan perbaikan tidak ditemukan. Kembali ke halaman Perbaikan untuk memilih ulang.");
    }
    if (!/^\d{6}$/.test(pin)) {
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
    setExpiredNotice(false);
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
      setReceipt({ message: successMessage, plan: updatedPlan });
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
          {expiredNotice ? (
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
          {mode === "pay" ? (
            <>
              <Card className="overflow-hidden">
                <div className="flex items-center justify-between border-b border-[var(--hairline)] px-5 py-3.5">
                  <h2 className="text-[14px] font-semibold text-[var(--ink-1)]">Rincian Bundle</h2>
                  <span className="font-mono text-[11px] text-[var(--ink-3)]">{activeItems.length} item</span>
                </div>
                <div className="divide-y divide-[var(--hairline)]">
                  {activeItems.map((item) => (
                    <div key={item.id} className="flex items-start justify-between gap-3 px-5 py-3.5">
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium text-[var(--ink-1)]">{item.title}</p>
                        <p className="tabular mt-0.5 font-mono text-[11px] text-[var(--ink-3)]">
                          {formatShortDateTime(item.startAt)} · {item.quantity}{" "}
                          {item.type === "HOTEL" ? "kamar" : "orang"}
                        </p>
                      </div>
                      <span className="tabular shrink-0 font-mono text-[13px] font-semibold text-[var(--ink-1)]">
                        {formatRupiah(item.price)}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-5">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <UsersIcon size={15} className="text-[var(--earth)]" />
                    <h2 className="text-[14px] font-semibold text-[var(--ink-1)]">Data Penumpang</h2>
                  </div>
                  <span className="text-[11px] text-[var(--ink-3)]">Tanpa NIK/paspor</span>
                </div>

                <div className="space-y-2.5">
                  {passengers.map((passenger, idx) => (
                    <div key={idx} className="surface-inset grid gap-3 rounded-xl p-3.5 sm:grid-cols-12">
                      <div className="sm:col-span-8">
                        <InputField
                          id={`pax-name-${idx}`}
                          label={`Penumpang ${idx + 1}`}
                          value={passenger.fullName}
                          onChange={(e) => {
                            const next = [...passengers];
                            next[idx] = { ...next[idx], fullName: e.target.value };
                            setPassengerDrafts(next);
                          }}
                          required
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <InputField
                          id={`pax-age-${idx}`}
                          label="Usia (thn)"
                          type="number"
                          min={0}
                          max={120}
                          value={passenger.age}
                          onChange={(e) => {
                            const next = [...passengers];
                            next[idx] = { ...next[idx], age: e.target.value };
                            setPassengerDrafts(next);
                          }}
                          required
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </>
          ) : null}

          {mode === "repair" && repairOption ? (
            <>
              <Card highlighted className="overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--hairline)] px-5 py-4">
                  <h2 className="text-[15px] font-bold text-[var(--ink-1)]">
                    {repairLabelMeta(repairOption.label).title}
                  </h2>
                  <Badge tone={repairOption.priceDiff <= 0 ? "safe" : "warn"}>
                    {formatPriceDiff(repairOption.priceDiff)}
                  </Badge>
                </div>

                <div className="space-y-3 p-5">
                  {repairOption.changes.length > 0 ? (
                    repairOption.changes.map((change) => (
                      <div key={change.itemId} className="grid gap-2.5 sm:grid-cols-2">
                        <div className="rounded-xl border border-[var(--danger-line)] bg-[var(--danger-wash)] p-3.5">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--danger-ink)]">
                            Sebelum
                          </span>
                          <p className="mt-1 text-[13px] text-[var(--ink-2)] line-through">{change.before}</p>
                        </div>
                        <div className="rounded-xl border border-[var(--safe-line)] bg-[var(--safe-wash)] p-3.5">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--safe-ink)]">
                            Sesudah
                          </span>
                          <p className="mt-1 text-[13px] font-semibold text-[var(--ink-1)]">{change.after}</p>
                          {change.fee > 0 ? (
                            <p className="tabular mt-1 font-mono text-[11px] text-[var(--warn-ink)]">
                              Biaya ubah {formatRupiah(change.fee)}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    ))
                  ) : (
                    <Alert tone="safe">Jadwal berlanjut tanpa ubahan pesanan.</Alert>
                  )}
                </div>
              </Card>

              {untouchedItems.length > 0 ? (
                <Card className="overflow-hidden">
                  <div className="flex items-center gap-2 border-b border-[var(--hairline)] px-5 py-3.5">
                    <CheckCircleIcon size={15} className="text-[var(--safe-ink)]" />
                    <h2 className="text-[13px] font-semibold text-[var(--ink-1)]">
                      Tetap Aman ({untouchedItems.length})
                    </h2>
                  </div>
                  <div className="divide-y divide-[var(--hairline)]">
                    {untouchedItems.map((item) => (
                      <div key={item.id} className="flex items-center justify-between gap-2 px-5 py-3 text-[12px]">
                        <span className="text-[var(--ink-2)]">{item.title}</span>
                        <Badge tone="safe">Tidak berubah</Badge>
                      </div>
                    ))}
                  </div>
                </Card>
              ) : null}
            </>
          ) : null}

          {mode === "refund" ? (
            <Card className="space-y-4 border-[var(--danger-line)] p-5">
              <h2 className="text-[15px] font-semibold text-[var(--ink-1)]">Kembalikan Dana Pesanan Terganggu</h2>
              <p className="text-[13px] text-[var(--ink-2)]">
                Hanya pesanan terganggu yang dibatalkan dengan pengembalian dana 100%. Pesanan lain tetap aktif.
              </p>
              {disruptedItem ? (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--danger-line)] bg-[var(--danger-wash)] p-4">
                  <div>
                    <p className="text-[13px] font-semibold text-[var(--ink-1)]">{disruptedItem.title}</p>
                    <p className="text-[11px] text-[var(--danger-ink)]">Refund 100%</p>
                  </div>
                  <span className="tabular font-mono text-[15px] font-bold text-[var(--safe-ink)]">
                    +{formatRupiah(disruptedItem.price)}
                  </span>
                </div>
              ) : null}
            </Card>
          ) : null}
        </div>

        <div className="lg:sticky lg:top-20 lg:col-span-5">
          <Card elevated className="space-y-5 p-5">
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
              disabled={submitting || pinLocked}
              error={pinError ?? undefined}
              demoHint={DEMO_PIN}
            />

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
          </Card>
        </div>
      </form>
    </div>
  );
}
