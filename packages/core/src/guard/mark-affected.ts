// Tandai pesanan yang terganggu dan ikut terdampak, beserta alasannya (Docs/ERD.md, aturan 2-4).
import type { PlanItem } from "@buywaee/contracts";
import { dateRange } from "../bundles/date-range";
import { fromWib, toWib } from "../catalog/wib";
import { AppError } from "../errors";

const MINUTE_MS = 60 * 1000;
const CANCEL_WINDOW_MS = 24 * 60 * MINUTE_MS;
const GAP_MS = 60 * MINUTE_MS;
const LATEST_HOTEL_ARRIVAL = "18:00";

export type GuardItem = Pick<PlanItem, "id" | "type" | "status" | "dependsOnItemId"> & { startAt: Date; endAt: Date };

// itemId menunjuk transportasi yang terganggu. delayMinutes wajib untuk DELAYED.
export type GuardDisruption = { itemId: string; type: "CANCELED" | "DELAYED"; delayMinutes: number | null };

export type ItemMark = { id: string; status: "DISRUPTED" | "AFFECTED" | "ACTIVE"; statusReason: string | null };

const CANCELED_REASONS = {
    HOTEL: "Transportasi pergi dibatalkan, jadi jadwal check-in belum pasti.",
    ATTRACTION: "Transportasi pergi dibatalkan, jadi jadwal kunjungan belum pasti.",
    TRANSPORT: "Transportasi pergi dibatalkan, jadi jadwal pulang belum pasti.",
};

const DELAYED_REASONS = {
    HOTEL: "lewat pukul 18.00 di hari check-in",
    ATTRACTION: "jadi tidak ada jeda 60 menit sebelum kunjungan dimulai",
    TRANSPORT: "jadi tidak ada jeda 60 menit sebelum transportasi pulang berangkat",
};

// Mis. "5 Februari pukul 19.00 WIB"
function wibText(date: Date): string {
    const wib = toWib(date);
    const day = wib.slice(0, 10);
    return `${dateRange(day, day)} pukul ${wib.slice(11, 16).replace(":", ".")} WIB`;
}

function isHitByDelay(item: GuardItem, newArrival: Date): boolean {
    if (item.type === "HOTEL") {
        const checkInDate = toWib(item.startAt).slice(0, 10);
        return newArrival > fromWib(checkInDate, LATEST_HOTEL_ARRIVAL);
    }
    return newArrival.getTime() + GAP_MS > item.startAt.getTime();
}

// Pesanan REPLACED dan CANCELED hanya riwayat, jadi tidak ikut dikembalikan.
export function markAffected(items: GuardItem[], disruption: GuardDisruption): ItemMark[] {
    const { itemId, type, delayMinutes } = disruption;
    const current = items.filter((item) => item.status !== "REPLACED" && item.status !== "CANCELED");
    const source = current.find((item) => item.id === itemId);

    if (source?.type !== "TRANSPORT") {
        throw new AppError("VALIDATION_ERROR", "Gangguan harus menunjuk transportasi yang masih berlaku.");
    }
    if (type === "DELAYED" && !(delayMinutes && delayMinutes > 0)) {
        throw new AppError("VALIDATION_ERROR", "delayMinutes wajib lebih dari 0 untuk DELAYED.");
    }

    const isCanceled = type === "CANCELED";
    const newArrival = new Date(source.endAt.getTime() + (isCanceled ? 0 : (delayMinutes ?? 0) * MINUTE_MS));
    const isHit = (item: GuardItem) =>
        isCanceled
            ? item.startAt.getTime() < source.endAt.getTime() + CANCEL_WINDOW_MS
            : isHitByDelay(item, newArrival);

    return current.map((item) => {
        if (item.id === itemId) {
            const statusReason = isCanceled
                ? "Transportasi ini dibatalkan."
                : `Transportasi ini terlambat ${delayMinutes} menit, diperkirakan tiba ${wibText(newArrival)}.`;
            return { id: item.id, status: "DISRUPTED", statusReason };
        }
        // Tidak ada yang bergantung pada transportasi pulang, jadi gangguannya berhenti di sini (aturan 4).
        if (item.dependsOnItemId !== itemId || !isHit(item)) {
            return { id: item.id, status: "ACTIVE", statusReason: null };
        }
        const statusReason = isCanceled
            ? CANCELED_REASONS[item.type]
            : `Transportasi pergi diperkirakan tiba ${wibText(newArrival)}, ${DELAYED_REASONS[item.type]}.`;
        return { id: item.id, status: "AFFECTED", statusReason };
    });
}
