// Ubah pesanan pada rencana menjadi isi PUT /api/plans/:planId, dan sebut kota tujuannya.
import type { Plan, PlanItem, PlanItemInput } from "@buywaee/contracts";

export const isCurrent = ({ status }: Pick<PlanItem, "status">) => status !== "REPLACED" && status !== "CANCELED";

function toInput({ type, refId, startAt, endAt }: PlanItem): PlanItemInput {
  const [start, end] = [startAt.slice(0, 10), endAt.slice(0, 10)];
  if (type === "HOTEL") return { type, refId, checkIn: start, checkOut: end };
  return type === "ATTRACTION" ? { type, refId, date: start } : { type, refId };
}

// replacement null berarti pesanannya dihapus
export const replaceItem = (items: PlanItem[], itemId: string, replacement: PlanItemInput | null): PlanItemInput[] =>
  items.filter(isCurrent).flatMap((item) => {
    if (item.id !== itemId) return [toInput(item)];
    return replacement ? [replacement] : [];
  });

// "Malang dan Denpasar": kota tempat menginap, atau kota tujuan kalau tidak menginap
export function planDestinations({ items, to }: Pick<Plan, "items" | "to">): string {
  const stays = [...new Set(items.filter((item) => item.type === "HOTEL" && isCurrent(item)).map(({ city }) => city))];
  return new Intl.ListFormat("id", { type: "conjunction" }).format(stays.length ? stays : [to]);
}
