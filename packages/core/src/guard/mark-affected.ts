// Tandai pesanan yang terganggu dan ikut terdampak, beserta alasannya (Docs/ERD.md, aturan 2-4).
import type { PlanItem } from "@buywaee/contracts";
import { dateRange } from "../bundles/date-range";
import { fromLocal, toLocal, zoneName } from "../catalog/wib";
import { AppError } from "../errors";

const MINUTE_MS = 60 * 1000;
const CANCEL_WINDOW_MS = 24 * 60 * MINUTE_MS;
const GAP_MS = 60 * MINUTE_MS;
const LATEST_HOTEL_ARRIVAL = "18:00";

// utcOffset: zona kota tujuan transportasi, atau kota hotel dan wisata. Bawaan WIB.
export type GuardItem = Pick<PlanItem, "id" | "type" | "status" | "dependsOnItemId"> & {
    startAt: Date;
    endAt: Date;
    utcOffset?: number;
};

// itemId menunjuk transportasi yang terganggu. delayMinutes wajib untuk DELAYED.
export type GuardDisruption = { itemId: string; type: "CANCELED" | "DELAYED"; delayMinutes: number | null };

export type ItemMark = { id: string; status: "DISRUPTED" | "AFFECTED" | "ACTIVE"; statusReason: string | null };

// next: sebutan transportasi sesudahnya, "pulang" atau "berikutnya"
const reasons = (next: string) => ({
    CANCELED: {
        HOTEL: "jadi jadwal check-in belum pasti",
        ATTRACTION: "jadi jadwal kunjungan belum pasti",
        TRANSPORT: `jadi jadwal ${next} belum pasti`,
    },
    DELAYED: {
        HOTEL: "lewat pukul 18.00 di hari check-in",
        ATTRACTION: "jadi tidak ada jeda 60 menit sebelum kunjungan dimulai",
        TRANSPORT: `jadi tidak ada jeda 60 menit sebelum transportasi ${next} berangkat`,
    },
});

// Mis. "5 Februari pukul 19.00 WIB"
function timeText(date: Date, utcOffset: number): string {
    const local = toLocal(date, utcOffset);
    const day = local.slice(0, 10);
    return `${dateRange(day, day)} pukul ${local.slice(11, 16).replace(":", ".")} ${zoneName(utcOffset)}`;
}

function isHitByDelay(item: GuardItem, newArrival: Date): boolean {
    if (item.type === "HOTEL") {
        const { startAt, utcOffset = 7 } = item;
        const checkInDate = toLocal(startAt, utcOffset).slice(0, 10);
        return newArrival > fromLocal(checkInDate, LATEST_HOTEL_ARRIVAL, utcOffset);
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
    // Pembatalan merambat ke semua ruas sesudahnya; keterlambatan hanya dinilai pada pesanan yang langsung menunggu
    const isWaiting = (item: GuardItem): boolean => {
        if (item.dependsOnItemId === itemId) return true;
        const parent = isCanceled ? current.find(({ id }) => id === item.dependsOnItemId) : undefined;
        return Boolean(parent && isWaiting(parent));
    };
    const isMultiCity = current.filter((item) => item.type === "TRANSPORT").length > 2;
    const sourceName = isMultiCity ? "Transportasi sebelumnya" : "Transportasi pergi";
    const reasonOf = reasons(isMultiCity ? "berikutnya" : "pulang")[type];
    const newArrival = new Date(source.endAt.getTime() + (isCanceled ? 0 : (delayMinutes ?? 0) * MINUTE_MS));
    const isHit = (item: GuardItem) =>
        isCanceled
            ? item.startAt.getTime() < source.endAt.getTime() + CANCEL_WINDOW_MS
            : isHitByDelay(item, newArrival);

    return current.map((item) => {
        if (item.id === itemId) {
            const statusReason = isCanceled
                ? "Transportasi ini dibatalkan."
                : `Transportasi ini terlambat ${delayMinutes} menit, diperkirakan tiba ${timeText(newArrival, source.utcOffset ?? 7)}.`;
            return { id: item.id, status: "DISRUPTED", statusReason };
        }
        // Tidak ada yang bergantung pada transportasi pulang, jadi gangguannya berhenti di sini (aturan 4).
        if (!isWaiting(item) || !isHit(item)) {
            return { id: item.id, status: "ACTIVE", statusReason: null };
        }
        const event = isCanceled ? "dibatalkan" : `diperkirakan tiba ${timeText(newArrival, source.utcOffset ?? 7)}`;
        const statusReason = `${sourceName} ${event}, ${reasonOf[item.type]}.`;
        return { id: item.id, status: "AFFECTED", statusReason };
    });
}
