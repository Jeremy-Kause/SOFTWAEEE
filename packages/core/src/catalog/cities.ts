// Daftar kota yang bisa dipilih.
import { db } from "@buywaee/db";

export function listCities() {
    return db.city.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } });
}