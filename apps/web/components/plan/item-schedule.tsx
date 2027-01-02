// Jadwal satu pesanan. Barisnya hanya boleh patah di koma, supaya jam mulai dan selesai tidak terpisah.
import type { PlanItem } from "@buywaee/contracts";
import { itemSchedule } from "@/lib/format";

export function ItemSchedule({ item }: { item: Pick<PlanItem, "type" | "startAt" | "endAt"> }) {
  const parts = itemSchedule(item).split(", ");
  return parts.map((part, i) => (
    <span key={part} className="inline-block whitespace-pre">
      {i < parts.length - 1 ? `${part}, ` : part}
    </span>
  ));
}
