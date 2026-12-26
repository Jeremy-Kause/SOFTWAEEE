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

// Dipakai pencarian dan pemeriksaan jadwal. closedDays: 0 = Minggu.
export function isClosedOn(closedDays: number[], date: string): boolean {
    return closedDays.includes(new Date(date).getUTCDay());
}

export function toAttractionResults(rows: AttractionRow[], date: string, people: number): Attraction[] {
    return rows
        .filter((row) => !isClosedOn(row.closedDays, date))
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