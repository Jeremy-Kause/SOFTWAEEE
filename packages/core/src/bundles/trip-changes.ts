// Perubahan kecil pada permintaan bundle yang mungkin menurunkan totalnya. Belum dicek ke katalog.
import { travelModeSchema, type Transport } from "@buywaee/contracts";
import { addDays, dateRange, weekdayName } from "./date-range";
import { toTripLegs, type BundleSearch } from "./trip-legs";

const SHIFT_DAYS = [-1, 1, -2, 2]; // yang paling dekat dulu, supaya dipilih kalau totalnya sama
const MODE_NAMES: Record<Transport["mode"], string> = { TRAIN: "kereta", BUS: "bus", PLANE: "pesawat" };

export type TripChange = {
    kind: "NIGHTS" | "DATES" | "MODE" | "AREA" | "ATTRACTION";
    label: string;
    search: BundleSearch;
};

function shorterTrips(search: BundleSearch, startDate: string, endDate: string): TripChange[] {
    const trips = [
        { startDate, endDate: addDays(endDate, -1) },
        { startDate: addDays(startDate, 1), endDate },
    ];
    return trips
        .filter((dates) => dates.endDate > dates.startDate) // bundle minimal 1 malam
        .map((dates) => ({
            kind: "NIGHTS",
            label: `Kurangi 1 malam menginap jadi ${dateRange(dates.startDate, dates.endDate)}`,
            search: { ...search, ...dates },
        }));
}

// Perubahan pada satu ruas perjalanan beberapa kota
function legChanges(search: BundleSearch, names: Map<string, string>): TripChange[] {
    const legs = search.legs ?? [];
    return legs.flatMap((leg, i): TripChange[] => {
        const city = names.get(leg.to) ?? leg.to;
        const withLeg = (change: Partial<typeof leg>) => ({
            ...search,
            legs: legs.map((other, j) => (j === i ? { ...other, ...change } : other)),
        });
        return [
            ...(leg.nights > 1
                ? [{ kind: "NIGHTS" as const, label: `Kurangi 1 malam di ${city}`, search: withLeg({ nights: leg.nights - 1 }) }]
                : []),
            ...(leg.mode
                ? [{ kind: "MODE" as const, label: `Bebaskan moda ke ${city}`, search: withLeg({ mode: undefined }) }]
                : []),
            ...(leg.hotelArea
                ? [
                      {
                          kind: "AREA" as const,
                          label: `Menginap di luar area ${leg.hotelArea.trim()}`,
                          search: withLeg({ hotelArea: undefined }),
                      },
                  ]
                : []),
        ];
    });
}

// today: tanggal WIB. Perjalanan tidak digeser ke hari ini atau sebelumnya.
export function tripChanges(search: BundleSearch, today: string, names = new Map<string, string>()): TripChange[] {
    const { startDate, modes, hotelArea } = search;
    const legs = toTripLegs(search);
    const endDate = legs[legs.length - 1].date;
    const changes: TripChange[] = search.legs ? [] : shorterTrips(search, startDate, endDate);

    for (const days of SHIFT_DAYS) {
        const dates = { startDate: addDays(startDate, days), endDate: addDays(endDate, days) };
        if (days < 0 && dates.startDate <= today) continue;
        const label = `Berangkat hari ${weekdayName(dates.startDate)}, ${dateRange(dates.startDate, dates.endDate)}`;
        changes.push({ kind: "DATES", label, search: { ...search, ...dates } });
    }

    if (search.legs) {
        if (search.includeAttraction !== false) {
            changes.push({ kind: "ATTRACTION", label: "Tanpa tiket wisata", search: { ...search, includeAttraction: false } });
        }
        return [...changes, ...legChanges(search, names)];
    }

    // Tanpa batasan moda atau area, bundle termurah sudah mempertimbangkan semuanya
    for (const mode of modes ? travelModeSchema.options : []) {
        if (modes?.includes(mode)) continue;
        changes.push({ kind: "MODE", label: `Ganti moda ke ${MODE_NAMES[mode]}`, search: { ...search, modes: [mode] } });
    }
    if (hotelArea) {
        const label = `Menginap di luar area ${hotelArea.trim()}`;
        changes.push({ kind: "AREA", label, search: { ...search, hotelArea: undefined } });
    }

    return changes;
}
