// Pilih kombinasi termurah yang jadwalnya cocok (Docs/ERD.md, aturan 12). Budget diperiksa pemanggilnya.
import type { Room, Transport } from "@buywaee/contracts";
import type { AttractionRow } from "../catalog/attraction-results";
import { checkSchedule } from "./schedule";

const DAY_MS = 24 * 60 * 60 * 1000;

export type BundleOptions = {
    outbounds: Transport[];
    inbounds: Transport[];
    room: Room; // cukup yang termurah, karena tanggal menginapnya sama untuk semua kamar
    attractions: AttractionRow[];
    startDate: string;
    endDate: string;
    people: number;
};

export type Bundle = {
    outbound: Transport;
    inbound: Transport;
    room: Room;
    attraction: AttractionRow;
    visitDate: string;
    total: number;
};

const toTrip = (transport: Transport) => ({
    departAt: new Date(transport.departAt),
    arriveAt: new Date(transport.arriveAt),
});

function datesBetween(startDate: string, endDate: string): string[] {
    const start = Date.parse(startDate);
    const count = (Date.parse(endDate) - start) / DAY_MS + 1;
    return Array.from({ length: count }, (_, i) => new Date(start + i * DAY_MS).toISOString().slice(0, 10));
}

// Kalau totalnya sama: wisata paling awal, lalu berangkat paling awal. ID membuat hasilnya selalu sama.
const tieKey = ({ visitDate, outbound, inbound, attraction }: Bundle) =>
    [visitDate, outbound.departAt, inbound.departAt, attraction.id, outbound.id, inbound.id].join("|");

const isBetter = (a: Bundle, b: Bundle) => a.total < b.total || (a.total === b.total && tieKey(a) < tieKey(b));

export function pickCheapestBundle(options: BundleOptions): Bundle | null {
    const { outbounds, inbounds, room, attractions, startDate, endDate, people } = options;
    const dates = datesBetween(startDate, endDate);
    let best: Bundle | null = null;

    for (const outbound of outbounds) {
        for (const inbound of inbounds) {
            for (const attraction of attractions) {
                const total = outbound.totalPrice + inbound.totalPrice + room.totalPrice + attraction.price * people;

                for (const visitDate of dates) {
                    const bundle = { outbound, inbound, room, attraction, visitDate, total };
                    if (best && !isBetter(bundle, best)) continue;

                    const { ok } = checkSchedule({
                        outbound: toTrip(outbound),
                        hotel: { checkIn: startDate, checkOut: endDate },
                        attractions: [{ ...attraction, date: visitDate }],
                        inbound: toTrip(inbound),
                    });
                    if (ok) best = bundle;
                }
            }
        }
    }

    return best;
}
