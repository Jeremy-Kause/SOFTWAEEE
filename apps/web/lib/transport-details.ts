// Detail, filter, dan urutan hasil pencarian yang khas untuk kereta, pesawat, dan bus.
import type { Transport } from "@buywaee/contracts";
import type { Filter } from "@/lib/filters";
import type { TravelMode } from "@/lib/stations";

// shortcut: tata kursi adalah contoh menurut kelas, pindah ke katalog setelah kolomnya ada (SPEC.md bagian 8)
const SEAT_LAYOUT: Record<string, string> = {
  "TRAIN:Ekonomi": "3-2",
  "TRAIN:Eksekutif": "2-2",
  "TRAIN:Premium Economy": "3-2",
  "BUS:Eksekutif": "2-2",
  "BUS:Patas": "2-3",
  "BUS:Travel": "1-2",
};

// Semua kereta dan bus di katalog ber-AC, jadi AC tidak perlu ditulis
export function transportDetails({ mode, class: seatClass, facilities }: Transport): string[] {
  const layout = SEAT_LAYOUT[`${mode}:${seatClass}`];
  return [...(layout ? [`Kursi ${layout}`] : []), ...facilities.filter((facility) => facility !== "AC")];
}

const DEPARTURE_TIMES = ["Pagi", "Siang", "Malam"];

function departureTime({ departAt }: Transport): string {
  const clock = departAt.slice(11, 16);
  if (clock >= "05:00" && clock < "12:00") return "Pagi";
  return clock >= "12:00" && clock < "18:00" ? "Siang" : "Malam";
}

const DEPARTURE: Filter<Transport> = {
  label: "Berangkat",
  valuesOf: (transport) => [departureTime(transport)],
  order: DEPARTURE_TIMES,
};
const SEAT_CLASS: Filter<Transport> = { label: "Kelas", valuesOf: (transport) => [transport.class] };

export const TRANSPORT_FILTERS: Record<TravelMode, Filter<Transport>[]> = {
  TRAIN: [SEAT_CLASS, DEPARTURE],
  PLANE: [
    { label: "Maskapai", valuesOf: ({ operator }) => [operator] },
    { label: "Bagasi", valuesOf: ({ facilities }) => facilities.filter((facility) => facility.startsWith("Bagasi")) },
    DEPARTURE,
  ],
  BUS: [SEAT_CLASS, { label: "Fasilitas", valuesOf: ({ facilities }) => facilities, needsAll: true }, DEPARTURE],
};

const durationMs = ({ departAt, arriveAt }: Transport) => Date.parse(arriveAt) - Date.parse(departAt);
const departMs = ({ departAt }: Transport) => Date.parse(departAt);

const COMPARE = {
  CHEAPEST: (a: Transport, b: Transport) => a.price - b.price,
  EARLIEST: (a: Transport, b: Transport) => departMs(a) - departMs(b),
  FASTEST: (a: Transport, b: Transport) => durationMs(a) - durationMs(b),
};
export type TransportSort = keyof typeof COMPARE;

export const sortTransports = (items: Transport[], by: TransportSort): Transport[] =>
  [...items].sort((a, b) => COMPARE[by](a, b) || departMs(a) - departMs(b));
