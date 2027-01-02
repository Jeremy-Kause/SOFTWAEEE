// Cari pesanan yang dipilih pengguna di katalog, lalu tempatkan di ruasnya. Tidak menyimpan apa pun.
import type { Room, Transport } from "@buywaee/contracts";
import { db } from "@buywaee/db";
import type { AttractionRow } from "../catalog/attraction-results";
import { searchHotels } from "../catalog/hotels";
import { searchTransports } from "../catalog/transports";
import { toLocal } from "../catalog/wib";
import { AppError } from "../errors";
import type { PlanLeg } from "./plan-legs";

type TransportInput = { type: "TRANSPORT"; refId: string };
type HotelInput = { type: "HOTEL"; refId: string; checkIn: string; checkOut: string };
type AttractionInput = { type: "ATTRACTION"; refId: string; date: string };
export type PlanItemInput = TransportInput | HotelInput | AttractionInput;

export type PlanTrip = { legs: PlanLeg[]; startDate: string; endDate: string; people: number };

// Urutannya sama dengan trip.legs: transportasi satu ruas, lalu isi perjalanan di kota tujuannya
export type SelectedLeg = {
    transport?: Transport;
    hotel?: { room: Room; checkIn: string; checkOut: string };
    visits: { attraction: AttractionRow; date: string }[];
};

const invalid = (message: string) => new AppError("VALIDATION_ERROR", message);

// Satu kota bisa disinggahi dua kali, jadi tanggalnya menentukan ruas. Setelah ruas terakhir tidak ada pesanan lagi.
function findStay(legs: PlanLeg[], cityId: string, date: string): number | undefined {
    const stays = legs.slice(0, -1).flatMap((leg, i) => (leg.to === cityId ? [i] : []));
    return stays.find((i) => date >= legs[i].date && date <= legs[i + 1].date) ?? stays[0];
}

async function findTransport({ refId }: TransportInput, { legs, people }: PlanTrip) {
    const row = await db.transport.findUnique({
        where: { id: refId },
        select: {
            departAt: true,
            origin: { select: { cityId: true, city: { select: { utcOffset: true } } } },
            destination: { select: { cityId: true } },
        },
    });
    if (!row) throw invalid("Transportasi itu tidak ditemukan.");

    const route = { from: row.origin.cityId, to: row.destination.cityId };
    const date = toLocal(row.departAt, row.origin.city.utcOffset).slice(0, 10);
    const matches = legs.flatMap(({ from, to }, i) => (from === route.from && to === route.to ? [i] : []));
    if (!matches.length) throw invalid("Rute transportasi itu berbeda dari kota asal dan tujuan rencana.");

    // Lewat pencarian, supaya kursi yang sedang ditahan ikut dihitung
    const available = await searchTransports({ ...route, date, people });
    const transport = available.find(({ id }) => id === refId);
    if (!transport) throw new AppError("NOT_AVAILABLE", "Kursi transportasi itu tidak cukup untuk semua penumpang.");
    return { leg: matches.find((i) => legs[i].date === date) ?? matches[0], transport };
}

async function findHotel({ refId, checkIn, checkOut }: HotelInput, { legs, people }: PlanTrip) {
    if (checkOut <= checkIn) throw invalid("Tanggal check-out harus setelah check-in.");

    const row = await db.room.findUnique({
        where: { id: refId },
        select: { hotel: { select: { cityId: true } } },
    });
    if (!row) throw invalid("Kamar itu tidak ditemukan.");
    const city = row.hotel.cityId;
    const leg = findStay(legs, city, checkIn);
    if (leg === undefined) throw invalid("Kamar itu tidak ada di kota tujuan rencana.");

    const available = await searchHotels({ city, checkIn, checkOut, people });
    const room = available.find(({ roomId }) => roomId === refId);
    if (!room) throw new AppError("NOT_AVAILABLE", "Kamar itu tidak tersedia di kota tujuan pada tanggal itu.");
    return { leg, hotel: { room, checkIn, checkOut } };
}

async function findVisits(inputs: AttractionInput[], { legs }: PlanTrip) {
    if (!inputs.length) return [];

    const cityIds = [...new Set(legs.slice(0, -1).map(({ to }) => to))];
    const rows = await Promise.all(cityIds.map((cityId) => db.attraction.findMany({ where: { cityId } })));
    return inputs.map(({ refId, date }) => {
        const attraction = rows.flat().find(({ id }) => id === refId);
        if (!attraction) throw invalid("Tempat wisata itu tidak ada di kota tujuan.");
        return { leg: findStay(legs, attraction.cityId, date), visit: { attraction, date } };
    });
}

export async function findSelection(trip: PlanTrip, items: PlanItemInput[]): Promise<SelectedLeg[]> {
    const [transports, hotels, visits] = await Promise.all([
        Promise.all(items.filter((item) => item.type === "TRANSPORT").map((item) => findTransport(item, trip))),
        Promise.all(items.filter((item) => item.type === "HOTEL").map((item) => findHotel(item, trip))),
        findVisits(items.filter((item) => item.type === "ATTRACTION"), trip),
    ]);

    const { legs } = trip;
    const isRoundTrip = legs.length === 2 && legs[1].to === legs[0].from;
    return legs.map((_, i) => {
        const inLeg = <T extends { leg?: number }>(rows: T[]) => rows.filter(({ leg }) => leg === i);
        const [transport, secondTransport] = inLeg(transports);
        const [hotel, secondHotel] = inLeg(hotels);
        if (secondTransport) {
            throw invalid("Setiap ruas hanya bisa memuat satu transportasi, misalnya satu transportasi pergi dan satu pulang.");
        }
        if (secondHotel) throw invalid("Setiap kota hanya bisa memuat satu hotel.");
        // Ruas rencana beberapa kota dibaca dari transportasinya, jadi tidak boleh ada yang hilang
        if (!transport && !isRoundTrip) throw invalid("Rencana beberapa kota harus memuat transportasi untuk setiap ruas.");
        return { transport: transport?.transport, hotel: hotel?.hotel, visits: inLeg(visits).map(({ visit }) => visit) };
    });
}
