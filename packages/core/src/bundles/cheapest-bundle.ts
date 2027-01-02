// Pilih kombinasi termurah yang jadwalnya cocok di semua ruas (Docs/ERD.md, aturan 12). Budget diperiksa pemanggilnya.
import type { Room, Transport } from "@buywaee/contracts";
import type { AttractionRow } from "../catalog/attraction-results";
import { offsetOf } from "../catalog/wib";
import { addDays } from "./date-range";
import { checkSchedule } from "./schedule";

export type Stay = {
    checkIn: string;
    checkOut: string;
    room: Room; // cukup yang termurah, karena tanggal menginapnya sama untuk semua kamar
};

// Pilihan transportasi satu ruas, lalu menginap di kota tujuannya. Transit dan ruas terakhir tidak menginap.
// attractions kosong berarti tanpa wisata.
export type LegOptions = { transports: Transport[]; stay?: Stay & { attractions: AttractionRow[] } };

type Visit = { attraction: AttractionRow; date: string };
export type BundleLeg = { transport: Transport; stay?: Stay; visit?: Visit };
export type Bundle = { legs: BundleLeg[]; total: number };

const toTrip = (transport: Transport) => ({
    departAt: new Date(transport.departAt),
    arriveAt: new Date(transport.arriveAt),
});
const compare = (a: string, b: string) => (a < b ? -1 : Number(a > b));

// Kalau totalnya sama: wisata paling awal, lalu berangkat paling awal. ID membuat hasilnya selalu sama.
const tieKey = ({ legs }: Bundle) =>
    [
        ...legs.map(({ visit }) => visit?.date),
        ...legs.map(({ transport }) => transport.departAt),
        ...legs.map(({ visit }) => visit?.attraction.id),
        ...legs.map(({ transport }) => transport.id),
    ].join("|");

const isBetter = (a: Bundle, b: Bundle) => a.total < b.total || (a.total === b.total && tieKey(a) < tieKey(b));
const cheapest = (bundles: Bundle[]) =>
    bundles.reduce<Bundle | null>((best, bundle) => (!best || isBetter(bundle, best) ? bundle : best), null);

// Semua kunjungan yang mungkin selama menginap, yang terbaik dulu
function visitChoices({ checkIn, checkOut, attractions }: NonNullable<LegOptions["stay"]>): Visit[] {
    const dates = [checkIn];
    while (dates[dates.length - 1] < checkOut) dates.push(addDays(dates[dates.length - 1], 1));
    return attractions
        .flatMap((attraction) => dates.map((date) => ({ attraction, date })))
        .sort(
            (a, b) =>
                a.attraction.price - b.attraction.price ||
                compare(a.date, b.date) ||
                compare(a.attraction.id, b.attraction.id),
        );
}

// Sambung jalur dengan transportasi ruas berikutnya, kalau menginap dan wisata di antaranya cocok
function connect(path: Bundle, next: Transport, stay: LegOptions["stay"], visits: Visit[], people: number): Bundle[] {
    const last = path.legs[path.legs.length - 1];
    const schedule = {
        outbound: toTrip(last.transport),
        hotel: stay,
        inbound: toTrip(next),
        utcOffset: offsetOf(last.transport.arriveAt),
    };
    if (!checkSchedule(schedule).ok) return [];

    const visit = visits.find(
        ({ attraction, date }) => checkSchedule({ ...schedule, attractions: [{ ...attraction, date }] }).ok,
    );
    if (visits.length && !visit) return [];

    const stayCost = (stay?.room.totalPrice ?? 0) + (visit ? visit.attraction.price * people : 0);
    const chosenStay = stay && { checkIn: stay.checkIn, checkOut: stay.checkOut, room: stay.room };
    return [
        {
            legs: [...path.legs.slice(0, -1), { transport: last.transport, stay: chosenStay, visit }, { transport: next }],
            total: path.total + stayCost + next.totalPrice,
        },
    ];
}

export function pickCheapestBundle(legs: LegOptions[], people: number): Bundle | null {
    let paths: Bundle[] = legs[0].transports.map((transport) => ({ legs: [{ transport }], total: transport.totalPrice }));

    // Cukup simpan jalur termurah ke tiap transportasi, karena kelanjutannya hanya bergantung pada transportasi itu
    for (let i = 1; i < legs.length; i++) {
        const { stay } = legs[i - 1];
        const visits = stay ? visitChoices(stay) : [];
        paths = legs[i].transports.flatMap(
            (next) => cheapest(paths.flatMap((path) => connect(path, next, stay, visits, people))) ?? [],
        );
    }

    return cheapest(paths);
}
