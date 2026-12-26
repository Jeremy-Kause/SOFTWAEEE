// Pilih dan tulis saran saat budget tidak cukup, dari perubahan yang totalnya sudah dihitung.
import type { TripChange } from "./trip-changes";

const MIN_SUGGESTIONS = 2;

export type PricedChange = Pick<TripChange, "kind" | "label"> & { total: number };

const rupiah = (amount: number) => `Rp${amount.toLocaleString("id-ID")}`;

function toText({ label, total }: PricedChange, budget: number): string {
    const fit = total <= budget ? "masuk budget" : `masih ${rupiah(total - budget)} di atas budget`;
    return `${label}: total ${rupiah(total)}, ${fit}`;
}

// Satu saran termurah per jenis perubahan, ditambah saran sejenis hanya kalau jumlahnya kurang dari minimal.
// Hasilnya bisa kurang dari 2 kalau katalog memang tidak punya pilihan yang lebih murah.
export function budgetSuggestions(changes: PricedChange[], cheapestTotal: number, budget: number): string[] {
    const cheaper = changes.filter((change) => change.total < cheapestTotal).sort((a, b) => a.total - b.total);
    const isFirstOfKind = (change: PricedChange) => cheaper.find(({ kind }) => kind === change.kind) === change;
    const best = cheaper.filter(isFirstOfKind);
    const others = cheaper.filter((change) => !isFirstOfKind(change));
    const extra = others.slice(0, Math.max(0, MIN_SUGGESTIONS - best.length));

    return [...best, ...extra].sort((a, b) => a.total - b.total).map((change) => toText(change, budget));
}
