// Periksa apakah jadwal pesanan dalam satu rencana cocok, beserta alasan tiap bentrok (Docs/ERD.md, aturan 15).
import { isClosedOn } from "../catalog/attraction-results";
import { fromWib, toWib } from "../catalog/wib";
import { visitTime } from "./visit-time";

const GAP_MS = 60 * 60 * 1000;

type Trip = { departAt: Date; arriveAt: Date };

// Tanggal ditulis YYYY-MM-DD dalam WIB. Pesanan yang tidak ada di rencana dikosongkan.
export type Schedule = {
    outbound?: Trip;
    hotel?: { checkIn: string; checkOut: string };
    attractions?: { name: string; date: string; openTime: string; closeTime: string; closedDays: number[] }[];
    inbound?: Trip;
};

export type ScheduleClash = {
    code:
        | "ARRIVES_AFTER_CHECK_IN"
        | "VISIT_TOO_SOON"
        | "ATTRACTION_CLOSED"
        | "VISIT_AFTER_CLOSING"
        | "RETURN_TOO_SOON_AFTER_VISIT"
        | "RETURN_NOT_ON_CHECK_OUT"
        | "RETURN_TOO_SOON_AFTER_ARRIVAL";
    message: string; // siap ditampilkan ke pengguna
};

const wibDate = (date: Date) => toWib(date).slice(0, 10);
const hasGap = (from: Date, to: Date) => to.getTime() - from.getTime() >= GAP_MS;

export function checkSchedule(schedule: Schedule): { ok: boolean; clashes: ScheduleClash[] } {
    const { outbound, hotel, attractions = [], inbound } = schedule;
    const clashes: ScheduleClash[] = [];
    const add = (code: ScheduleClash["code"], message: string) => clashes.push({ code, message });

    if (outbound && hotel && wibDate(outbound.arriveAt) > hotel.checkIn) {
        add("ARRIVES_AFTER_CHECK_IN", "Transportasi pergi tiba setelah tanggal check-in hotel.");
    }

    for (const { name, date, openTime, closeTime, closedDays } of attractions) {
        const visit = visitTime(date, openTime);

        if (outbound && !hasGap(outbound.arriveAt, visit.startAt)) {
            add("VISIT_TOO_SOON", `Kunjungan ke ${name} harus mulai minimal 60 menit setelah transportasi pergi tiba.`);
        }
        if (isClosedOn(closedDays, date)) {
            add("ATTRACTION_CLOSED", `${name} tutup di hari kunjungan.`);
        }
        if (visit.endAt > fromWib(date, closeTime)) {
            add("VISIT_AFTER_CLOSING", `${name} tutup sebelum kunjungan 2 jam selesai.`);
        }
        if (inbound && !hasGap(visit.endAt, inbound.departAt)) {
            add(
                "RETURN_TOO_SOON_AFTER_VISIT",
                `Transportasi pulang harus berangkat minimal 60 menit setelah kunjungan ke ${name} selesai.`,
            );
        }
    }

    if (hotel && inbound && wibDate(inbound.departAt) !== hotel.checkOut) {
        add("RETURN_NOT_ON_CHECK_OUT", "Transportasi pulang harus berangkat di tanggal check-out hotel.");
    }
    if (outbound && inbound && !hasGap(outbound.arriveAt, inbound.departAt)) {
        add(
            "RETURN_TOO_SOON_AFTER_ARRIVAL",
            "Transportasi pulang harus berangkat minimal 60 menit setelah transportasi pergi tiba.",
        );
    }

    return { ok: clashes.length === 0, clashes };
}
