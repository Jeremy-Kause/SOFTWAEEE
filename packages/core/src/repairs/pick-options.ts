// Pilih sampai 3 perbaikan dari semua yang layak, lalu tentukan rekomendasinya (Docs/ERD.md, aturan 13).
import type { RepairOption, Transport } from "@buywaee/contracts";
import { arrivesAtNight, type RepairCandidate } from "./repair-candidate";

const MAX_OPTIONS = 3;

export type PickedOption = { label: RepairOption["label"]; isRecommended: boolean; candidate: RepairCandidate };

const byPrice = (a: RepairCandidate, b: RepairCandidate) => a.priceDiff - b.priceDiff;
const byArrival = (a: RepairCandidate, b: RepairCandidate) => a.trip.arriveAt.getTime() - b.trip.arriveAt.getTime();
const byNight = (a: RepairCandidate, b: RepairCandidate) =>
    Number(arrivesAtNight(a.trip.arriveAt)) - Number(arrivesAtNight(b.trip.arriveAt));

// Paling sedikit mengubah pesanan tanpa biaya tambah. Seimbang atau semuanya menambah biaya: yang termurah.
function pickRecommended(candidates: RepairCandidate[]): RepairCandidate | undefined {
    const free = candidates.filter((candidate) => candidate.priceDiff <= 0);
    if (!free.length) return [...candidates].sort(byPrice)[0];
    return [...free].sort((a, b) => a.changes.length - b.changes.length || byPrice(a, b))[0];
}

// original: transportasi yang terganggu, acuan "sekelas" untuk COMFORTABLE.
export function pickOptions(
    candidates: RepairCandidate[],
    original: Pick<Transport, "mode" | "class">,
): PickedOption[] {
    const feasible = candidates.filter((candidate) => !candidate.clashes.length);
    const keep = feasible.find((candidate) => !candidate.changes.length);
    const changed = feasible.filter((candidate) => candidate !== keep);
    const sameClass = changed.filter(
        ({ trip }) => trip.mode === original.mode && trip.class === original.class,
    );

    const ranked: [RepairOption["label"], RepairCandidate | undefined][] = [
        ["KEEP", keep],
        ["CHEAPEST", [...changed].sort((a, b) => byPrice(a, b) || byArrival(a, b))[0]],
        ["FASTEST", [...changed].sort((a, b) => byArrival(a, b) || byPrice(a, b))[0]],
        ["COMFORTABLE", [...sameClass].sort((a, b) => byNight(a, b) || byArrival(a, b) || byPrice(a, b))[0]],
    ];
    // Satu perbaikan bisa menang di beberapa label; tampilkan sekali saja
    const picked = new Map<RepairCandidate, RepairOption["label"]>();
    for (const [label, candidate] of ranked) {
        if (candidate && !picked.has(candidate) && picked.size < MAX_OPTIONS) picked.set(candidate, label);
    }

    const recommended = pickRecommended([...picked.keys()]);
    return [...picked].map(([candidate, label]) => ({ label, candidate, isRecommended: candidate === recommended }));
}
