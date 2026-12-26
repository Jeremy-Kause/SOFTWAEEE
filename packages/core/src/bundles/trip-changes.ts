// Perubahan kecil pada permintaan bundle yang mungkin menurunkan totalnya. Belum dicek ke katalog.
import { travelModeSchema, type Transport } from "@buywaee/contracts";
import { dateRange } from "./date-range";
import type { BundleSearch } from "./find-bundle";

const DAY_MS = 24 * 60 * 60 * 1000;
const SHIFT_DAYS = [-1, 1, -2, 2]; // yang paling dekat dulu, supaya dipilih kalau totalnya sama
const MODE_NAMES: Record<Transport["mode"], string> = { TRAIN: "kereta", BUS: "bus", PLANE: "pesawat" };
const weekdayFormat = new Intl.DateTimeFormat("id-ID", { weekday: "long", timeZone: "UTC" });

export type TripChange = {
    kind: "NIGHTS" | "DATES" | "MODE" | "AREA";
    label: string;
    search: BundleSearch;
};

const addDays = (date: string, days: number) => new Date(Date.parse(date) + days * DAY_MS).toISOString().slice(0, 10);

// today: tanggal WIB. Perjalanan tidak digeser ke hari ini atau sebelumnya.
export function tripChanges(search: BundleSearch, today: string): TripChange[] {
    const { startDate, endDate, modes, hotelArea } = search;
    const changes: TripChange[] = [];

    const shorterTrips = [
        { startDate, endDate: addDays(endDate, -1) },
        { startDate: addDays(startDate, 1), endDate },
    ];
    for (const dates of shorterTrips) {
        if (dates.endDate <= dates.startDate) continue; // bundle minimal 1 malam
        const label = `Kurangi 1 malam menginap jadi ${dateRange(dates.startDate, dates.endDate)}`;
        changes.push({ kind: "NIGHTS", label, search: { ...search, ...dates } });
    }

    for (const days of SHIFT_DAYS) {
        const dates = { startDate: addDays(startDate, days), endDate: addDays(endDate, days) };
        if (days < 0 && dates.startDate <= today) continue;
        const weekday = weekdayFormat.format(new Date(dates.startDate));
        const label = `Berangkat hari ${weekday}, ${dateRange(dates.startDate, dates.endDate)}`;
        changes.push({ kind: "DATES", label, search: { ...search, ...dates } });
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
