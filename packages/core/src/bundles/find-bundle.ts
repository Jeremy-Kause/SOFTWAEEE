// Cari bahan bundle di katalog lalu pilih yang termurah, tanpa melihat budget dan tanpa menyimpan apa pun.
import type { Transport } from "@buywaee/contracts";
import { db } from "@buywaee/db";
import { searchHotels } from "../catalog/hotels";
import { searchTransports } from "../catalog/transports";
import { countPayingPeople } from "../pricing/people";
import { pickCheapestBundle, type Bundle } from "./cheapest-bundle";

export type BundleSearch = {
    from: string;
    to: string;
    startDate: string;
    endDate: string;
    adults: number;
    childAges: number[];
    modes?: Transport["mode"][];
    hotelArea?: string;
};

// reason siap ditampilkan ke pengguna
export type BundleResult = { ok: true; bundle: Bundle } | { ok: false; reason: string };

const missing = (reason: string): BundleResult => ({ ok: false, reason });
const normalize = (text: string) => text.trim().toLowerCase();

export async function findBundle(search: BundleSearch): Promise<BundleResult> {
    const { from, to, startDate, endDate, modes, hotelArea } = search;
    if (endDate <= startDate) return missing("Bundle berisi hotel, jadi perjalanannya minimal 1 malam.");

    const people = countPayingPeople(search.adults, search.childAges);
    // Baris wisata dibaca langsung karena pemeriksaan jadwal butuh closedDays
    const [allOutbounds, allInbounds, allRooms, attractions] = await Promise.all([
        searchTransports({ from, to, date: startDate, people }),
        searchTransports({ from: to, to: from, date: endDate, people }),
        searchHotels({ city: to, checkIn: startDate, checkOut: endDate, people }),
        db.attraction.findMany({ where: { cityId: to } }),
    ]);

    const matchesMode = (transport: Transport) => !modes || modes.includes(transport.mode);
    const outbounds = allOutbounds.filter(matchesMode);
    const inbounds = allInbounds.filter(matchesMode);
    // Sudah urut dari yang termurah
    const room = allRooms.find((option) => !hotelArea || normalize(option.area) === normalize(hotelArea));

    if (!outbounds.length) return missing("Tidak ada transportasi pergi yang sesuai di tanggal itu.");
    if (!inbounds.length) return missing("Tidak ada transportasi pulang yang sesuai di tanggal itu.");
    if (!room) return missing(`Tidak ada kamar yang tersedia${hotelArea ? ` di area ${hotelArea.trim()}` : ""} di tanggal itu.`);
    if (!attractions.length) return missing("Tidak ada tempat wisata di kota tujuan.");

    const bundle = pickCheapestBundle({ outbounds, inbounds, room, attractions, startDate, endDate, people });
    return bundle ? { ok: true, bundle } : missing("Tidak ada kombinasi yang jadwalnya cocok di tanggal itu.");
}
