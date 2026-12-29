// Kartu tanda terima setelah pembayaran, perbaikan, atau refund disetujui dengan PIN.
"use client";

import type { Plan } from "@buywaee/contracts";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRightIcon, CheckCircleIcon, ShieldCheckIcon } from "@/components/ui/icons";
import { formatRupiah } from "@/lib/format";

interface ConfirmReceiptCardProps {
  message: string;
  plan: Plan;
  remainingBalance: number;
}

export function ConfirmReceiptCard({ message, plan, remainingBalance }: ConfirmReceiptCardProps) {
  const activeReceiptItems = plan.items.filter((i) => i.status === "ACTIVE");

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <Card highlighted className="space-y-5 p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--safe-line)] bg-[var(--safe-wash)] text-[var(--safe-ink)]">
            <CheckCircleIcon size={22} />
          </span>
          <div>
            <h1 className="text-xl font-bold text-[var(--ink-1)]">Persetujuan Berhasil</h1>
            <p className="mt-1 text-[13px] text-[var(--ink-2)]">{message}</p>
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
          <span className="tabular font-mono text-base font-bold text-[var(--ink-1)]">
            {formatRupiah(remainingBalance)}
          </span>
        </div>

        <Link href={`/trips/${plan.id}`} className="block">
          <Button fullWidth size="lg">
            Buka Perjalanan Saya
            <ArrowRightIcon size={15} />
          </Button>
        </Link>
      </Card>
    </div>
  );
}
