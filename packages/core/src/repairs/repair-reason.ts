// Alasan singkat tiap pilihan perbaikan, siap ditampilkan ke pengguna.
import type { RepairOption } from "@buywaee/contracts";
import { weekdayName } from "../bundles/date-range";
import { toLocal, zoneName } from "../catalog/wib";
import { arrivesAtNight, type RepairCandidate } from "./repair-candidate";

function mainReason(label: RepairOption["label"], { trip, priceDiff }: RepairCandidate): string {
    const { arriveAt, utcOffset = 7 } = trip;
    const arrival = toLocal(arriveAt, utcOffset);
    switch (label) {
        case "KEEP":
            return "Transportasinya tetap dipakai walaupun terlambat, tanpa biaya tambahan.";
        case "CHEAPEST":
            return priceDiff > 0 ? "Biaya tambahannya paling kecil." : "Paling murah dan biayanya tidak bertambah.";
        case "FASTEST":
            return `Tiba paling awal, ${weekdayName(arrival.slice(0, 10))} pukul ${arrival.slice(11, 16).replace(":", ".")} ${zoneName(utcOffset)}.`;
        case "COMFORTABLE":
            return arrivesAtNight(trip)
                ? "Moda dan kelasnya sama dengan pesanan awal."
                : "Moda dan kelasnya sama dengan pesanan awal, dan tidak tiba malam.";
        case "MANUAL":
            return "Pengganti pilihanmu sendiri, dan jadwalnya cocok.";
    }
}

export function repairReason(label: RepairOption["label"], candidate: RepairCandidate): string {
    const movesOthers = candidate.changes.some((change) => change.action === "UPDATE");
    const effect = movesOthers ? "Jadwal pesanan yang terdampak ikut disesuaikan." : "Pesanan lain tidak berubah.";
    return `${mainReason(label, candidate)} ${effect}`;
}
