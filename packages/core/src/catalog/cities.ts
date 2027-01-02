// Daftar kota yang bisa dipilih, beserta pulau, zona waktu, dan koordinatnya.
import { db } from "@buywaee/db";

export function listCities() {
    return db.city.findMany({
        select: {
            id: true,
            name: true,
            code: true,
            province: true,
            island: true,
            utcOffset: true,
            latitude: true,
            longitude: true,
        },
        orderBy: { name: "asc" },
    });
}
