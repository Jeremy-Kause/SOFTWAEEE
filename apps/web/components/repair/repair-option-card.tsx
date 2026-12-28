// Kartu satu pilihan perbaikan berdimensi dengan bilah perbandingan budget dan pratinjau hover peta.
"use client";

import type { RepairOption } from "@buywaee/contracts";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRightIcon, CheckCircleIcon, LockIcon } from "@/components/ui/icons";
import { formatPriceDiff, formatRupiah, repairLabelMeta } from "@/lib/format";

interface RepairOptionCardProps {
  planId: string;
  option: RepairOption;
  expired: boolean;
  budget: number | null;
  previewed?: boolean;
  onPreview?: () => void;
}

export function RepairOptionCard({
  planId,
  option,
  expired,
  budget,
  previewed = false,
  onPreview,
}: RepairOptionCardProps) {
  const meta = repairLabelMeta(option.label);
  const overBudget = budget !== null && option.newTotal > budget;
  const budgetPct = budget ? Math.min(100, Math.round((option.newTotal / budget) * 100)) : 0;
  const diffTone = option.priceDiff < 0 ? "safe" : option.priceDiff === 0 ? "earth" : "warn";
  const highlight = (option.isRecommended || previewed) && !expired;

  return (
    <div
      onMouseEnter={onPreview}
      onFocus={onPreview}
      className={`flex h-full flex-col justify-between rounded-2xl p-5 transition-[border-color,box-shadow,transform] duration-150 ${
        highlight ? "surface-focal" : "surface-card hover:border-[var(--hairline-strong)]"
      } ${expired ? "opacity-50" : ""}`}
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-[16px] font-bold text-[var(--ink-1)]">{meta.title}</h3>
            <p className="mt-0.5 text-[12px] text-[var(--ink-3)]">{meta.subtitle}</p>
          </div>
          {option.isRecommended ? <Badge tone="earth">Rekomendasi</Badge> : null}
        </div>

        {/* Selisih biaya + bilah posisi terhadap budget */}
        <div className="surface-inset space-y-2 rounded-xl p-3.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span
              className={`tabular font-mono text-[15px] font-bold ${
                diffTone === "safe"
                  ? "text-[var(--safe-ink)]"
                  : diffTone === "earth"
                    ? "text-[var(--earth-bright)]"
                    : "text-[var(--warn-ink)]"
              }`}
            >
              {formatPriceDiff(option.priceDiff)}
            </span>
            <span className="tabular font-mono text-[12px] text-[var(--ink-2)]">{formatRupiah(option.newTotal)}</span>
          </div>

          {budget ? (
            <div className="space-y-1">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[rgba(255,255,255,0.06)]">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${budgetPct}%`,
                    backgroundColor: overBudget ? "var(--warn-ink)" : "var(--safe-ink)",
                  }}
                />
              </div>
              <p className={`tabular text-[11px] ${overBudget ? "text-[var(--warn-ink)]" : "text-[var(--ink-3)]"}`}>
                {overBudget
                  ? `+${formatRupiah(option.newTotal - budget)} di atas budget`
                  : `Masuk budget (${formatRupiah(budget)})`}
              </p>
            </div>
          ) : null}
        </div>

        <p className="text-[12px] leading-relaxed text-[var(--ink-2)]">{option.reason}</p>

        {option.changes.length > 0 ? (
          <div className="space-y-2">
            {option.changes.map((change) => (
              <div key={`${option.id}-${change.itemId}`} className="surface-inset rounded-xl p-3 text-[12px]">
                <p className="text-[var(--ink-3)] line-through">{change.before}</p>
                <p className="mt-1 font-medium text-[var(--ink-1)]">→ {change.after}</p>
                {change.fee > 0 ? (
                  <p className="tabular mt-1 font-mono text-[11px] text-[var(--warn-ink)]">
                    Biaya ubah {formatRupiah(change.fee)}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-xl border border-[var(--safe-line)] bg-[var(--safe-wash)] p-3 text-[12px] text-[var(--safe-ink)]">
            <CheckCircleIcon size={15} />
            <span>Tidak ada pesanan yang perlu diubah.</span>
          </div>
        )}
      </div>

      <div className="pt-4">
        {expired ? (
          <Button variant="secondary" fullWidth disabled>
            Waktu Tahan Habis
          </Button>
        ) : (
          <Link href={`/trips/${planId}/confirm?mode=repair&optionId=${option.id}`} className="block">
            <Button variant={option.isRecommended ? "primary" : "secondary"} fullWidth size="md">
              <LockIcon size={14} />
              Pilih &amp; Tinjau
              <ArrowRightIcon size={14} />
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}
