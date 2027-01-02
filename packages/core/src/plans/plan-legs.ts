// Ruas perjalanan satu rencana: pulang pergi untuk 1 kota, atau dibaca dari urutan transportasinya untuk beberapa kota.
import { toLocal } from "../catalog/wib";
import type { PlanRow } from "./get-plan";

export type PlanLeg = {
    from: string; // ID kota
    to: string;
    date: string; // tanggal berangkat
    utcOffset: number; // zona kota tujuan
    name?: string; // sebutan di pesan, mis. "transportasi ke Malang"; kosong untuk pergi dan pulang
};

type City = { id: string; utcOffset: number };

export function roundTripLegs(origin: City, destination: City, startDate: string, endDate: string): PlanLeg[] {
    return [
        { from: origin.id, to: destination.id, date: startDate, utcOffset: destination.utcOffset },
        { from: destination.id, to: origin.id, date: endDate, utcOffset: origin.utcOffset },
    ];
}

export function planLegs({ originCity, destinationCity, startDate, endDate, items }: PlanRow): PlanLeg[] {
    const transports = items.flatMap(({ transport }) => (transport ? [transport] : []));
    const cityIds = [originCity.id, destinationCity.id];
    const isRoundTrip =
        transports.length <= 2 &&
        transports.every(({ origin, destination }) => cityIds.includes(origin.cityId) && cityIds.includes(destination.cityId));
    if (isRoundTrip) {
        const day = (date: Date) => date.toISOString().slice(0, 10);
        return roundTripLegs(originCity, destinationCity, day(startDate), day(endDate));
    }

    return transports.map(({ origin, destination, departAt }) => ({
        from: origin.cityId,
        to: destination.cityId,
        date: toLocal(departAt, origin.city.utcOffset).slice(0, 10),
        utcOffset: destination.city.utcOffset,
        name: `transportasi ke ${destination.city.name}`,
    }));
}
