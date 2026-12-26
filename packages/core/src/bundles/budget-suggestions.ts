// Pilih dan tulis saran saat budget tidak cukup, dari perubahan yang totalnya sudah dihitung.
import type { TripChange } from "./trip-changes";

const MIN_SUGGESTIONS = 2;

export type PricedChange = Pick<TripChange, "kind" | "label"> & { total: number };

const rupiah = (amount: number) => `Rp${amount.toLocaleString("id-ID")}`;

function toText({ label, total }: PricedChange, budget: number): string {
    const fit = total <= budget ? "masuk budget" : `masih ${rupiah(total - budget)} di atas budget`;
    return `${label}: total ${rupiah(total)}, ${fit}`;
}

// Dipakai kalau pilihan yang lebih murah kurang dari minimal. Yang pertama dan terakhir selalu ada, jadi pasti cukup.
function fallbacks(notCheaper: PricedChange[], cheapestTotal: number, budget: number): string[] {
    return [
        `Naikkan budget menjadi ${rupiah(cheapestTotal)}`,
        ...notCheaper.map((change) => toText(change, budget)),
        `Ubah tanggal atau jumlah orang untuk menutup kekurangan ${rupiah(cheapestTotal - budget)}`,
    ];
}

// Selalu minimal 2 saran (SPEC.md bagian 2): satu yang termurah per jenis perubahan, lalu yang sejenis, lalu cadangan.
export function budgetSuggestions(changes: PricedChange[], cheapestTotal: number, budget: number): string[] {
    const sorted = [...changes].sort((a, b) => a.total - b.total);
    const cheaper = sorted.filter((change) => change.total < cheapestTotal);
    const notCheaper = sorted.filter((change) => change.total >= cheapestTotal);

    const isFirstOfKind = (change: PricedChange) => cheaper.find(({ kind }) => kind === change.kind) === change;
    const best = cheaper.filter(isFirstOfKind);
    const others = cheaper.filter((change) => !isFirstOfKind(change));
    const extra = others.slice(0, Math.max(0, MIN_SUGGESTIONS - best.length));
    const suggestions = [...best, ...extra].sort((a, b) => a.total - b.total).map((change) => toText(change, budget));

    const lacking = Math.max(0, MIN_SUGGESTIONS - suggestions.length);
    return [...suggestions, ...fallbacks(notCheaper, cheapestTotal, budget).slice(0, lacking)];
}
