// Cari bahan bundle di katalog lalu pilih yang termurah, tanpa melihat budget dan tanpa menyimpan apa pun.
import { db } from "@buywaee/db";
import { listCities } from "../catalog/cities";
import { searchHotels } from "../catalog/hotels";
import { searchTransports } from "../catalog/transports";
import { countPayingPeople } from "../pricing/people";
import { pickCheapestBundle, type Bundle, type LegOptions } from "./cheapest-bundle";
import { addDays, dateRange } from "./date-range";
import { toTripLegs, type BundleSearch, type TripLeg } from "./trip-legs";

// reason siap ditampilkan ke pengguna
export type BundleResult = { ok: true; bundle: Bundle; legs: TripLeg[] } | { ok: false; reason: string };
type LegResult = { options: LegOptions } | { missing: "TRANSPORT" | "ROOM" | "ATTRACTION" };

const missing = (reason: string): BundleResult => ({ ok: false, reason });
const normalize = (text: string) => text.trim().toLowerCase();

async function findLeg(leg: TripLeg, people: number, withAttraction: boolean): Promise<LegResult> {
    const { from, to, date, nights, modes, timeWindow, hotelArea } = leg;
    const checkOut = addDays(date, nights);
    const [allTransports, rooms, attractions] = await Promise.all([
        searchTransports({ from, to, date, people, timeWindow }),
        nights ? searchHotels({ city: to, checkIn: date, checkOut, people }) : [],
        // Baris wisata dibaca langsung karena pemeriksaan jadwal butuh closedDays
        nights && withAttraction ? db.attraction.findMany({ where: { cityId: to } }) : [],
    ]);

    const transports = allTransports.filter(({ mode }) => !modes || modes.includes(mode));
    if (!transports.length) return { missing: "TRANSPORT" };
    if (!nights) return { options: { transports } };

    // Sudah urut dari yang termurah
    const room = rooms.find((option) => !hotelArea || normalize(option.area) === normalize(hotelArea));
    if (!room) return { missing: "ROOM" };
    if (withAttraction && !attractions.length) return { missing: "ATTRACTION" };
    return { options: { transports, stay: { checkIn: date, checkOut, room, attractions } } };
}

async function cityNamer() {
    const cities = await listCities();
    return (id: string) => cities.find((city) => city.id === id)?.name ?? id;
}

// Sebutkan kotanya hanya kalau rutenya beberapa kota; pada 1 kota cukup "pergi" dan "pulang"
async function missingReason(what: "TRANSPORT" | "ROOM" | "ATTRACTION", leg: TripLeg, index: number, isMultiCity: boolean) {
    const name = isMultiCity ? await cityNamer() : String;
    const when = isMultiCity ? `pada ${dateRange(leg.date, leg.date)}` : "di tanggal itu";

    if (what === "TRANSPORT") {
        const route = isMultiCity ? `dari ${name(leg.from)} ke ${name(leg.to)}` : index ? "pulang" : "pergi";
        return `Tidak ada transportasi ${route} yang sesuai ${when}.`;
    }
    const place = isMultiCity ? ` di ${name(leg.to)}` : "";
    if (what === "ATTRACTION") return `Tidak ada tempat wisata${place || " di kota tujuan"}.`;
    const area = leg.hotelArea ? ` di area ${leg.hotelArea.trim()}` : "";
    return `Tidak ada kamar yang tersedia${area}${place} ${when}.`;
}

// Sebutkan ruas pertama yang tidak menyambung, supaya jelas bagian mana yang perlu diubah
async function clashReason(legs: TripLeg[], options: LegOptions[], people: number) {
    const index = options.findIndex((_, end) => !pickCheapestBundle(options.slice(0, end + 1), people));
    const [arrival, next] = [legs[index - 1], legs[index]];
    const name = await cityNamer();
    const [place, day] = [name(next.from), dateRange(arrival.date, arrival.date)];
    return arrival.nights
        ? `Transportasi ke ${place} pada ${day} tiba setelah tanggal check-in. Coba moda atau waktu berangkat lain.`
        : `Tidak ada transportasi dari ${place} ke ${name(next.to)} yang berangkat minimal 60 menit setelah tiba di ${place} pada ${day}. Coba moda lain, atau menginap dulu di ${place}.`;
}

export async function findBundle(search: BundleSearch): Promise<BundleResult> {
    const legs = toTripLegs(search);
    if (!legs.some(({ nights }) => nights > 0)) {
        return missing("Bundle berisi hotel, jadi perjalanannya minimal 1 malam.");
    }

    const people = countPayingPeople(search.adults, search.childAges);
    const isMultiCity = Boolean(search.legs);
    const withAttraction = search.includeAttraction !== false;
    const results = await Promise.all(legs.map((leg) => findLeg(leg, people, withAttraction)));

    const options: LegOptions[] = [];
    for (const [i, result] of results.entries()) {
        if ("missing" in result) return missing(await missingReason(result.missing, legs[i], i, isMultiCity));
        options.push(result.options);
    }

    const bundle = pickCheapestBundle(options, people);
    if (bundle) return { ok: true, bundle, legs };

    const withoutVisits = options.map(({ transports, stay }) => ({ transports, stay: stay && { ...stay, attractions: [] } }));
    if (!isMultiCity) return missing("Tidak ada kombinasi yang jadwalnya cocok di tanggal itu.");
    return missing(
        withAttraction && pickCheapestBundle(withoutVisits, people)
            ? "Jadwalnya tidak menyisakan waktu untuk wisata. Bundle tanpa tiket wisata masih bisa disusun."
            : await clashReason(legs, withoutVisits, people),
    );
}
