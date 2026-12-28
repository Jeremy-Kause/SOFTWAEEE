// Sesuaikan hotel dan wisata dengan satu transportasi pengganti, lalu hitung selisih biayanya (Docs/ERD.md, aturan 5, 6, 15).
import type { PlanItem, Transport } from "@buywaee/contracts";
import { addDays } from "../bundles/date-range";
import { checkSchedule, type ScheduleClash } from "../bundles/schedule";
import { visitTime } from "../bundles/visit-time";
import { fromWib, toWib } from "../catalog/wib";
import { priceDiff } from "../pricing/totals";

// Pesanan lain di rencana. Hanya yang terdampak boleh berubah.
export type RepairItem = Pick<PlanItem, "id" | "type" | "price"> & {
    startAt: Date;
    endAt: Date;
    isAffected: boolean;
    hotel?: { checkInTime: string; changeFee: number };
    attraction?: { name: string; openTime: string; closeTime: string; closedDays: number[] };
};

// transportId null berarti tetap memakai transportasi yang terlambat, dengan jam barunya.
export type RepairTrip = Pick<Transport, "mode" | "class"> & {
    transportId: string | null;
    departAt: Date;
    arriveAt: Date;
    price: number; // untuk semua penumpang
};

export type RepairContext = {
    source: { id: string; price: number };
    isOutbound: boolean;
    others: RepairItem[];
    endDate: string; // tanggal pulang, batas akhir memindahkan wisata
};

// Kolomnya sama dengan repair_changes
export type RepairChangeDraft = {
    planItemId: string;
    action: "REPLACE" | "UPDATE";
    transportId: string | null;
    startAt: Date;
    endAt: Date;
    newPrice: number;
    fee: number;
};

export type RepairCandidate = {
    trip: RepairTrip;
    changes: RepairChangeDraft[];
    priceDiff: number;
    clashes: ScheduleClash[]; // kosong berarti layak
    notes: string[];
};

const EVENING = "18:00";
const wibDate = (date: Date) => toWib(date).slice(0, 10);

// Tiba pukul 18.00 atau setelahnya, atau sebelum pukul 06.00
export function arrivesAtNight(arriveAt: Date): boolean {
    const time = toWib(arriveAt).slice(11, 16);
    return time >= EVENING || time < "06:00";
}

export function buildCandidate(context: RepairContext, trip: RepairTrip): RepairCandidate {
    const { source, isOutbound, others, endDate } = context;
    const otherTransport = others.find((item) => item.type === "TRANSPORT");
    const otherTrip = otherTransport && { departAt: otherTransport.startAt, arriveAt: otherTransport.endAt };
    const trips = isOutbound ? { outbound: trip, inbound: otherTrip } : { outbound: otherTrip, inbound: trip };
    const arrivalDate = wibDate(trip.arriveAt);

    const changes: (RepairChangeDraft & { oldPrice: number })[] = [];
    const notes: string[] = [];

    if (trip.transportId) {
        changes.push({
            planItemId: source.id,
            action: "REPLACE",
            transportId: trip.transportId,
            startAt: trip.departAt,
            endAt: trip.arriveAt,
            oldPrice: source.price,
            newPrice: trip.price,
            fee: 0,
        });
    }

    const hotelItem = others.find((item) => item.type === "HOTEL");
    const hotel = hotelItem && { checkIn: wibDate(hotelItem.startAt), checkOut: wibDate(hotelItem.endAt) };
    if (isOutbound && hotel && hotelItem.hotel) {
        const { checkInTime, changeFee } = hotelItem.hotel;
        if (hotelItem.isAffected && arrivalDate > hotel.checkIn && arrivalDate < hotel.checkOut) {
            const lostNights = (Date.parse(arrivalDate) - Date.parse(hotel.checkIn)) / (24 * 60 * 60 * 1000);
            hotel.checkIn = arrivalDate;
            notes.push(`Menginap berkurang ${lostNights} malam`);
            changes.push({
                planItemId: hotelItem.id,
                action: "UPDATE",
                transportId: null,
                startAt: fromWib(arrivalDate, checkInTime),
                endAt: hotelItem.endAt,
                oldPrice: hotelItem.price,
                newPrice: hotelItem.price, // malam yang tidak dipakai tidak dikembalikan
                fee: changeFee,
            });
        } else if (arrivalDate === hotel.checkIn && toWib(trip.arriveAt).slice(11, 16) >= EVENING) {
            notes.push("Check-in hotel mundur ke malam");
        }
    }

    const visits = others.flatMap((item) =>
        item.attraction ? [{ ...item.attraction, item, date: wibDate(item.startAt) }] : [],
    );
    for (const visit of visits) {
        const fits = (date: string) => checkSchedule({ ...trips, attractions: [{ ...visit, date }] }).ok;
        if (!visit.item.isAffected || fits(visit.date)) continue;

        const taken = visits.filter((other) => other !== visit).map((other) => other.date);
        let date = arrivalDate;
        while (date <= endDate && (taken.includes(date) || !fits(date))) date = addDays(date, 1);
        if (date > endDate) continue; // bentroknya dilaporkan checkSchedule di bawah

        visit.date = date;
        changes.push({
            planItemId: visit.item.id,
            action: "UPDATE",
            transportId: null,
            ...visitTime(date, visit.openTime),
            oldPrice: visit.item.price,
            newPrice: visit.item.price,
            fee: 0,
        });
    }

    return {
        trip,
        changes: changes.map(({ oldPrice: _, ...change }) => change),
        priceDiff: priceDiff(changes),
        clashes: checkSchedule({ ...trips, hotel, attractions: visits }).clashes,
        notes,
    };
}
