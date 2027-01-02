// Periksa jadwal di satu kota singgah: tiba, menginap, wisata, lalu berangkat lagi (Docs/ERD.md, aturan 15).
import { isClosedOn } from "../catalog/attraction-results";
import { fromLocal, toLocal } from "../catalog/wib";
import { visitTime } from "./visit-time";

const GAP_MS = 60 * 60 * 1000;
const ROUND_TRIP = { outbound: "transportasi pergi", inbound: "transportasi pulang" };

type Trip = { departAt: Date; arriveAt: Date };

// Tanggal ditulis YYYY-MM-DD dalam jam lokal. Pesanan yang tidak ada di rencana dikosongkan.
export type Schedule = {
    outbound?: Trip;
    hotel?: { checkIn: string; checkOut: string };
    attractions?: { name: string; date: string; openTime: string; closeTime: string; closedDays: number[] }[];
    inbound?: Trip;
    utcOffset?: number; // zona kota itu; bawaan WIB
    names?: { outbound: string; inbound: string }; // sebutan transportasi di pesan, mis. "transportasi ke Malang"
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

const capitalize = (text: string) => text[0].toUpperCase() + text.slice(1);
const hasGap = (from: Date, to: Date) => to.getTime() - from.getTime() >= GAP_MS;

export function checkSchedule(schedule: Schedule): { ok: boolean; clashes: ScheduleClash[] } {
    const { outbound, hotel, attractions = [], inbound, utcOffset = 7, names = ROUND_TRIP } = schedule;
    const localDate = (date: Date) => toLocal(date, utcOffset).slice(0, 10);
    const clashes: ScheduleClash[] = [];
    const add = (code: ScheduleClash["code"], message: string) => clashes.push({ code, message });

    if (outbound && hotel && localDate(outbound.arriveAt) > hotel.checkIn) {
        add("ARRIVES_AFTER_CHECK_IN", `${capitalize(names.outbound)} tiba setelah tanggal check-in hotel.`);
    }

    for (const { name, date, openTime, closeTime, closedDays } of attractions) {
        const visit = visitTime(date, openTime, utcOffset);

        if (outbound && !hasGap(outbound.arriveAt, visit.startAt)) {
            add("VISIT_TOO_SOON", `Kunjungan ke ${name} harus mulai minimal 60 menit setelah ${names.outbound} tiba.`);
        }
        if (isClosedOn(closedDays, date)) {
            add("ATTRACTION_CLOSED", `${name} tutup di hari kunjungan.`);
        }
        if (visit.endAt > fromLocal(date, closeTime, utcOffset)) {
            add("VISIT_AFTER_CLOSING", `${name} tutup sebelum kunjungan 2 jam selesai.`);
        }
        if (inbound && !hasGap(visit.endAt, inbound.departAt)) {
            add(
                "RETURN_TOO_SOON_AFTER_VISIT",
                `${capitalize(names.inbound)} harus berangkat minimal 60 menit setelah kunjungan ke ${name} selesai.`,
            );
        }
    }

    if (hotel && inbound && localDate(inbound.departAt) !== hotel.checkOut) {
        add("RETURN_NOT_ON_CHECK_OUT", `${capitalize(names.inbound)} harus berangkat di tanggal check-out hotel.`);
    }
    if (outbound && inbound && !hasGap(outbound.arriveAt, inbound.departAt)) {
        add(
            "RETURN_TOO_SOON_AFTER_ARRIVAL",
            `${capitalize(names.inbound)} harus berangkat minimal 60 menit setelah ${names.outbound} tiba.`,
        );
    }

    return { ok: clashes.length === 0, clashes };
}
