// Cari kamar hotel yang tersedia di semua malam menginap (Docs/API.md, endpoint 5).
import { db } from "@buywaee/db";
import { toRoomResults } from "./room-results";

const DAY_MS = 24 * 60 * 60 * 1000;

export type HotelSearch = { city: string; checkIn: string; checkOut: string; people: number };

export async function searchHotels(search: HotelSearch) {
    const checkIn = new Date(search.checkIn);
    const checkOut = new Date(search.checkOut);
    const rows = await db.room.findMany({
        where: { hotel: { cityId: search.city } },
        include: { hotel: true, nights: { where: { date: { gte: checkIn, lt: checkOut } } } },
    });

    const nightCount = (checkOut.getTime() - checkIn.getTime()) / DAY_MS;
    return toRoomResults(rows, nightCount, search.people);
}