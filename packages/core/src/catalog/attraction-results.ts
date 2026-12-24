// Ubah baris tempat wisata menjadi hasil pencarian: buka di tanggal itu, termurah dulu.
import type { Attraction } from "@buywaee/contracts";

export type AttractionRow = {
    id: string;
    name: string;
    description: string;
    openTime: string;
    closeTime: string;
    price: number;
    closedDays: number[];
};

export function toAttractionResults(rows: AttractionRow[], date: string, people: number): Attraction[] {
    const weekday = new Date(date).getUTCDay(); // 0 = Minggu, sama dengan closedDays

    return rows
        .filter((row) => !row.closedDays.includes(weekday))
        .map((row) => ({
            id: row.id,
            name: row.name,
            description: row.description,
            openTime: row.openTime,
            closeTime: row.closeTime,
            price: row.price,
            totalPrice: row.price * people,
        }))
        .sort((a, b) => a.price - b.price || a.id.localeCompare(b.id));
}