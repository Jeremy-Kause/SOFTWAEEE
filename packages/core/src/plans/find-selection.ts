// Cari pesanan yang dipilih pengguna di katalog, beserta ketersediaannya. Tidak menyimpan apa pun.
import type { Room, Transport } from "@buywaee/contracts";
import { db } from "@buywaee/db";
import type { AttractionRow } from "../catalog/attraction-results";
import { searchHotels } from "../catalog/hotels";
import { searchTransports } from "../catalog/transports";
import { toWib } from "../catalog/wib";
import { AppError } from "../errors";

type TransportInput = { type: "TRANSPORT"; refId: string };
type HotelInput = { type: "HOTEL"; refId: string; checkIn: string; checkOut: string };
type AttractionInput = { type: "ATTRACTION"; refId: string; date: string };
export type PlanItemInput = TransportInput | HotelInput | AttractionInput;

// from dan to berupa ID kota
export type PlanTrip = { from: string; to: string; startDate: string; endDate: string; people: number };

export type Selection = {
    outbound?: Transport;
    inbound?: Transport;
    hotel?: { room: Room; checkIn: string; checkOut: string };
    visits: { attraction: AttractionRow; date: string }[];
};

const invalid = (message: string) => new AppError("VALIDATION_ERROR", message);

async function findTransport({ refId }: TransportInput, { from, to, people }: PlanTrip) {
    const row = await db.transport.findUnique({
        where: { id: refId },
        select: { departAt: true, origin: { select: { cityId: true } }, destination: { select: { cityId: true } } },
    });
    if (!row) throw invalid("Transportasi itu tidak ditemukan.");

    const route = { from: row.origin.cityId, to: row.destination.cityId };
    const isOutbound = route.from === from && route.to === to;
    if (!isOutbound && !(route.from === to && route.to === from)) {
        throw invalid("Rute transportasi itu berbeda dari kota asal dan tujuan rencana.");
    }

    // Lewat pencarian, supaya kursi yang sedang ditahan ikut dihitung
    const available = await searchTransports({ ...route, date: toWib(row.departAt).slice(0, 10), people });
    const transport = available.find(({ id }) => id === refId);
    if (!transport) throw new AppError("NOT_AVAILABLE", "Kursi transportasi itu tidak cukup untuk semua penumpang.");
    return { transport, isOutbound };
}

async function findHotel({ refId, checkIn, checkOut }: HotelInput, { to, people }: PlanTrip) {
    if (checkOut <= checkIn) throw invalid("Tanggal check-out harus setelah check-in.");

    const available = await searchHotels({ city: to, checkIn, checkOut, people });
    const room = available.find(({ roomId }) => roomId === refId);
    if (!room) throw new AppError("NOT_AVAILABLE", "Kamar itu tidak tersedia di kota tujuan pada tanggal itu.");
    return { room, checkIn, checkOut };
}

async function findVisits(inputs: AttractionInput[], { to }: PlanTrip) {
    if (!inputs.length) return [];

    const attractions = await db.attraction.findMany({ where: { cityId: to } });
    return inputs.map(({ refId, date }) => {
        const attraction = attractions.find(({ id }) => id === refId);
        if (!attraction) throw invalid("Tempat wisata itu tidak ada di kota tujuan.");
        return { attraction, date };
    });
}

export async function findSelection(trip: PlanTrip, items: PlanItemInput[]): Promise<Selection> {
    const [hotelInput, ...otherHotels] = items.filter((item) => item.type === "HOTEL");
    if (otherHotels.length) throw invalid("Satu rencana hanya bisa memuat satu hotel.");

    const [transports, hotel, visits] = await Promise.all([
        Promise.all(items.filter((item) => item.type === "TRANSPORT").map((item) => findTransport(item, trip))),
        hotelInput && findHotel(hotelInput, trip),
        findVisits(items.filter((item) => item.type === "ATTRACTION"), trip),
    ]);
    const outbounds = transports.filter(({ isOutbound }) => isOutbound);
    const inbounds = transports.filter(({ isOutbound }) => !isOutbound);
    if (outbounds.length > 1 || inbounds.length > 1) {
        throw invalid("Satu rencana hanya bisa memuat satu transportasi pergi dan satu transportasi pulang.");
    }

    return { outbound: outbounds[0]?.transport, inbound: inbounds[0]?.transport, hotel, visits };
}
