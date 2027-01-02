// Ubah permintaan bundle menjadi ruas berurutan. Perjalanan 1 kota pulang pergi sama dengan 2 ruas.
import type { Transport, TripLegInput } from "@buywaee/contracts";
import { AppError } from "../errors";
import { addDays } from "./date-range";

const DAY_MS = 24 * 60 * 60 * 1000;

// Kolom 1 kota (to, endDate, modes, hotelArea) tidak dipakai kalau legs diisi
export type BundleSearch = {
    from: string;
    to?: string;
    startDate: string;
    endDate?: string;
    adults: number;
    childAges: number[];
    modes?: Transport["mode"][];
    hotelArea?: string;
    legs?: TripLegInput[];
    includeAttraction?: boolean;
};

export type TripLeg = {
    from: string;
    to: string;
    date: string; // tanggal berangkat, sekaligus tanggal check-in di kota tujuan
    nights: number;
    modes?: Transport["mode"][];
    timeWindow?: TripLegInput["timeWindow"];
    hotelArea?: string;
};

export function toTripLegs({ from, to, startDate, endDate, modes, hotelArea, legs }: BundleSearch): TripLeg[] {
    if (legs) {
        let city = from;
        let date = startDate;
        return legs.map(({ mode, ...leg }) => {
            const result = { ...leg, from: city, date, modes: mode && [mode] };
            city = leg.to;
            date = addDays(date, leg.nights);
            return result;
        });
    }

    if (!to || !endDate) throw new AppError("VALIDATION_ERROR", "Kota tujuan dan tanggal pulang wajib diisi.");
    const nights = (Date.parse(endDate) - Date.parse(startDate)) / DAY_MS;
    return [
        { from, to, date: startDate, nights, modes, hotelArea },
        { from: to, to: from, date: endDate, nights: 0, modes },
    ];
}
