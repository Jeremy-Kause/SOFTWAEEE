// Urutkan pesanan seperti dijalani: hotel dan wisata tampil setelah transportasi yang mengantar ke kotanya.
import type { PlanItem } from "@buywaee/contracts";

export function sortItems(items: PlanItem[]): PlanItem[] {
    const arrivals = new Map(items.map(({ id, endAt }) => [id, Date.parse(endAt)]));
    // Hotel yang check-in-nya pukul 14.00 baru dipakai setelah transportasinya tiba
    const usedAt = ({ startAt, dependsOnItemId }: PlanItem) =>
        Math.max(Date.parse(startAt), arrivals.get(dependsOnItemId ?? "") ?? 0);
    return [...items].sort((a, b) => usedAt(a) - usedAt(b));
}
