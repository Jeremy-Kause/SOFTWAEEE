// Cari tempat wisata yang buka pada satu tanggal (Docs/API.md, endpoint 6).
import { db } from "@buywaee/db";
import { toAttractionResults } from "./attraction-results";

export type AttractionSearch = { city: string; date: string; people: number };

export async function searchAttractions(search: AttractionSearch) {
    const rows = await db.attraction.findMany({ where: { cityId: search.city } });

    return toAttractionResults(rows, search.date, search.people);
}