// Persetujuan dengan PIN: bayar rencana, terapkan perbaikan, atau kembalikan dana.
"use client";

import type { Plan, PlanItem, RepairOption } from "@buywaee/contracts";
import Link from "next/link";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { passengerFieldId, PassengerFields } from "@/components/confirm/passenger-fields";
import { PaySummary, RefundSummary, RepairSummary } from "@/components/confirm/confirm-summary-sections";
import { HoldTimer } from "@/components/repair/hold-timer";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { PinInput } from "@/components/ui/pin-input";
import { useNow } from "@/hooks/use-now";
import { useSession } from "@/hooks/use-session";
import { approveRepairOption, isApiClientError, payPlan, refundPlanItem } from "@/lib/api-client";
import { DEMO_PIN, findDemoAccountByEmail } from "@/lib/demo-accounts";
import { formatRupiah, formatTime } from "@/lib/format";
import { defaultPassengers, passengerErrors } from "@/lib/passengers";

export type Approval =
  | { kind: "PAY" }
  | { kind: "REPAIR"; option: RepairOption }
  | { kind: "REFUND"; canceled: PlanItem };

// Yang dipotong dari saldo; minus berarti uangnya kembali
function amountOf(plan: Plan, approval: Approval): number {
  if (approval.kind === "PAY") return plan.total;
  return approval.kind === "REPAIR" ? approval.option.priceDiff : -approval.canceled.price;
}

const SUBMIT = { PAY: "Bayar", REPAIR: "Setujui perubahan", REFUND: "Kembalikan dana" };

interface ConfirmFormProps {
  plan: Plan;
  approval: Approval;
  onUpdated: (plan: Plan) => void;
  onReload: () => void;
  onDone: () => void;
}

export function ConfirmForm({ plan, approval, onUpdated, onReload, onDone }: ConfirmFormProps) {
  const { user, profile, refreshProfile, refreshPlans } = useSession();
  const [passengers, setPassengers] = useState(() =>
    defaultPassengers(plan, findDemoAccountByEmail(user?.email)?.family ?? []),
  );
  const [isChecked, setIsChecked] = useState(false); // kesalahan baru ditampilkan setelah dicoba dikirim
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [isLocked, setIsLocked] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const problemRef = useRef<HTMLDivElement>(null);
  const now = useNow();

  const option = approval.kind === "REPAIR" ? approval.option : null;
  const isExpired = option !== null && Date.parse(option.expiresAt) <= now;
  const amount = amountOf(plan, approval);
  const balance = profile?.balance ?? 0;
  const shortage = amount - balance;
  const errors = isChecked && approval.kind === "PAY" ? passengerErrors(passengers) : [];

  const explain = (error: unknown) => {
    setPin("");
    if (!isApiClientError(error)) return setProblem("Belum berhasil. Coba lagi.");
    const { attemptsLeft, lockedUntil } = error.details ?? {};
    if (error.code === "PIN_WRONG") {
      // Isiannya baru aktif lagi setelah kiriman selesai
      requestAnimationFrame(() => document.getElementById("pin")?.focus());
      return setPinError(typeof attemptsLeft === "number" ? `PIN salah. Sisa ${attemptsLeft} percobaan.` : error.message);
    }
    if (error.code === "PIN_LOCKED") {
      setIsLocked(true);
      return setPinError(
        typeof lockedUntil === "string" ? `PIN terkunci sampai ${formatTime(lockedUntil)}.` : "PIN terkunci 15 menit.",
      );
    }
    setProblem(error.message);
    // Dimuat ulang juga saat server gagal menjawab, supaya terlihat kalau ternyata sudah berhasil
    if (["PRICE_CHANGED", "INVALID_STATUS", "INTERNAL_ERROR", "NETWORK_ERROR"].includes(error.code)) onReload();
    requestAnimationFrame(() => problemRef.current?.focus());
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    setProblem(null);
    setIsChecked(true);
    const invalid = approval.kind === "PAY" ? passengerErrors(passengers).findIndex(Boolean) : -1;
    if (invalid >= 0) return document.getElementById(passengerFieldId(invalid))?.focus();
    if (pin.length < 6) {
      setPinError("Isi PIN 6 angka.");
      return document.getElementById("pin")?.focus();
    }

    setPinError(null);
    setSubmitting(true);
    try {
      if (approval.kind === "PAY") {
        await payPlan(plan.id, {
          expectedTotal: plan.total,
          pin,
          passengers: passengers.map(({ fullName, age }) => ({ fullName: fullName.trim(), age: Number(age) })),
        });
      } else if (approval.kind === "REPAIR") {
        await approveRepairOption(approval.option.id, { pin });
      } else {
        await refundPlanItem(plan.id, { pin });
      }
      await Promise.all([refreshProfile(), refreshPlans()]);
      onDone();
    } catch (error: unknown) {
      explain(error);
      setSubmitting(false);
    }
  };

  const summary: ReactNode =
    approval.kind === "PAY" ? (
      <PaySummary plan={plan} onUpdated={onUpdated} />
    ) : approval.kind === "REPAIR" ? (
      <RepairSummary plan={plan} option={approval.option} />
    ) : (
      <RefundSummary plan={plan} canceled={approval.canceled} />
    );

  return (
    <form
      noValidate
      onSubmit={(event) => void submit(event)}
      className="mx-auto grid w-full max-w-312 flex-1 items-start gap-x-14 gap-y-10 px-6 py-12 lg:grid-cols-[minmax(0,1fr)_23rem]"
    >
      <div className="space-y-10">
        {summary}
        {approval.kind === "PAY" ? (
          <PassengerFields passengers={passengers} errors={errors} onChange={setPassengers} />
        ) : null}
      </div>

      <aside aria-label="Persetujuan" className="space-y-5 rounded-2xl bg-muted p-6 lg:sticky lg:top-6">
        <div>
          <p className="text-muted-foreground">
            {approval.kind === "PAY" ? "Total" : amount > 0 ? "Biaya tambahan" : amount < 0 ? "Dana kembali" : "Biaya"}
          </p>
          <p className="figures text-4xl font-semibold">{formatRupiah(Math.abs(amount))}</p>
        </div>
        <dl className="space-y-1 border-t pt-4">
          <div className="flex justify-between gap-4">
            <dt>Saldo simulasi</dt>
            <dd className="figures">{formatRupiah(balance)}</dd>
          </div>
          {shortage <= 0 ? (
            <div className="flex justify-between gap-4 font-semibold">
              <dt>Setelah ini</dt>
              <dd className="figures">{formatRupiah(balance - amount)}</dd>
            </div>
          ) : null}
        </dl>

        {option && option.changes.length ? <HoldTimer expiresAt={option.expiresAt} /> : null}
        {problem ? (
          <div ref={problemRef} tabIndex={-1}>
            <Alert tone="danger">{problem}</Alert>
          </div>
        ) : null}

        {isExpired ? (
          <Button asChild className="w-full">
            <Link href={`/trips/${plan.id}/repair`}>Cari pilihan baru</Link>
          </Button>
        ) : shortage > 0 ? (
          <Alert tone="danger">Saldo kurang {formatRupiah(shortage)}. Ganti pesanan dengan yang lebih murah.</Alert>
        ) : (
          <>
            <PinInput
              value={pin}
              onChange={(next) => {
                setPin(next);
                if (!isLocked) setPinError(null);
              }}
              disabled={submitting || isLocked}
              error={pinError}
              hint={`PIN semua akun demo: ${DEMO_PIN}`}
            />
            <Button type="submit" size="lg" disabled={submitting || isLocked} className="w-full">
              {submitting ? "Memproses…" : SUBMIT[approval.kind]}
            </Button>
          </>
        )}
      </aside>
    </form>
  );
}
