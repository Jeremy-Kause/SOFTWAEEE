// Cari transportasi pengganti di katalog (Docs/ERD.md, aturan 7 dan 10). Tidak menyimpan apa pun.
import type { Transport } from "@buywaee/contracts";
import { db } from "@buywaee/db";
import { addDays } from "../bundles/date-range";
import { searchTransports } from "../catalog/transports";
import { offsetOf, toLocal } from "../catalog/wib";
import { AppError } from "../errors";
import type { RepairTrip } from "./repair-candidate";

export type ReplacementSearch = {
    from: string;
    to: string;
    people: number;
    disruptionId: string; // kursi yang ditahan gangguan ini sendiri tetap boleh dipakai
    disruptedIds: string[]; // keberangkatan yang pernah terganggu di rencana ini
    now: Date; // waktu demo, supaya yang sudah berangkat tidak ditawarkan
};

const toTrip = (transport: Transport): RepairTrip => ({
    transportId: transport.id,
    mode: transport.mode,
    class: transport.class,
    departAt: new Date(transport.departAt),
    arriveAt: new Date(transport.arriveAt),
    price: transport.totalPrice,
    utcOffset: offsetOf(transport.arriveAt),
});

// Semua pengganti dari startDate sampai endDate (tanggal lokal kota asal, keduanya termasuk)
export async function findReplacements(
    search: ReplacementSearch,
    startDate: string,
    endDate: string,
): Promise<RepairTrip[]> {
    const { from, to, people, disruptionId, disruptedIds, now } = search;
    const dates = [startDate];
    while (dates[dates.length - 1] < endDate) dates.push(addDays(dates[dates.length - 1], 1));

    const results = await Promise.all(
        dates.map((date) => searchTransports({ from, to, date, people }, disruptionId)),
    );
    return results
        .flat()
        .filter(({ id }) => !disruptedIds.includes(id))
        .map(toTrip)
        .filter(({ departAt }) => departAt > now);
}

// Pengganti yang dipilih pengguna sendiri
export async function findChosenReplacement(search: ReplacementSearch, transportId: string): Promise<RepairTrip> {
    const { from, to, people, disruptionId, disruptedIds, now } = search;
    const row = await db.transport.findUnique({
        where: { id: transportId },
        select: {
            departAt: true,
            origin: { select: { cityId: true, city: { select: { utcOffset: true } } } },
            destination: { select: { cityId: true } },
        },
    });
    if (!row) throw new AppError("NOT_FOUND", "Transportasi itu tidak ditemukan.");
    if (row.origin.cityId !== from || row.destination.cityId !== to) {
        throw new AppError("NO_OPTION", "Rute transportasi itu berbeda dari pesanan yang terganggu.");
    }
    if (disruptedIds.includes(transportId)) {
        throw new AppError("NO_OPTION", "Transportasi itu sedang terganggu, jadi tidak bisa dipakai sebagai pengganti.");
    }
    if (row.departAt <= now) throw new AppError("NO_OPTION", "Transportasi itu sudah berangkat.");

    const date = toLocal(row.departAt, row.origin.city.utcOffset).slice(0, 10);
    const available = await searchTransports({ from, to, date, people }, disruptionId);
    const chosen = available.find(({ id }) => id === transportId);
    if (!chosen) throw new AppError("NOT_AVAILABLE", "Kursi transportasi itu tidak cukup untuk semua penumpang.");
    return toTrip(chosen);
}
