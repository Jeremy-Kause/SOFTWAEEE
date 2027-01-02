// Satu pilihan pengganti: apa, kapan, dampaknya ke pesanan lain, dan selisih biayanya.
"use client";

import type { RepairOption } from "@buywaee/contracts";
import { Badge } from "@/components/ui/badge";
import { formatPriceDiff, formatRupiah, repairLabel } from "@/lib/format";
import { cn } from "@/lib/utils";

interface RepairOptionCardProps {
  option: RepairOption;
  keptName: string; // nama transportasi lama, kalau pilihan ini tetap memakainya
  budget: number | null;
  selected: boolean;
  onSelect: () => void;
}

export function RepairOptionCard({ option, keptName, budget, selected, onSelect }: RepairOptionCardProps) {
  const replacement = option.changes.find(({ action }) => action === "REPLACE");
  const [name, ...time] = (replacement?.after ?? `${keptName}, tetap dipakai`).split(", ");
  const overBudget = budget === null ? 0 : option.newTotal - budget;

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "flex min-w-0 flex-col gap-1 rounded-2xl border-3 bg-card px-4.5 py-4 text-left",
        selected ? "border-primary" : "border-card hover:border-coast",
      )}
    >
      <span className="flex min-h-7 w-full flex-wrap items-center justify-between gap-x-2 gap-y-1 text-sm font-semibold text-primary">
        {repairLabel(option.label)}
        {/* Pilihan yang dicari sendiri bukan saran dari sistem */}
        {option.isRecommended && option.label !== "MANUAL" ? <Badge tone="solid">Rekomendasi</Badge> : null}
      </span>
      <span className="text-lg leading-snug font-semibold tracking-tight">{name}</span>
      <span className="text-[0.9375rem]">{time.join(", ")}</span>
      <span className="figures pt-1 text-[1.375rem] font-semibold">{formatPriceDiff(option.priceDiff)}</span>
      {overBudget > 0 ? (
        <span className="text-[0.9375rem] text-warning">{formatRupiah(overBudget)} di atas budget</span>
      ) : null}
      <span className="pt-1 text-[0.9375rem] leading-snug text-muted-foreground">
        {[option.reason, ...option.notes.map((note) => `${note}.`)].join(" ")}
      </span>
    </button>
  );
}
