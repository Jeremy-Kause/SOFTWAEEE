// Susun keberangkatan harian dari data induk: rute demo, penerbangan, serta kereta dan bus dengan perhentian.
import { cities } from "../data/cities";
import { routes } from "../data/demo-routes";
import { airlines, flights } from "../data/flights";
import { services, type Service } from "../data/services";
import { stations, type Station } from "../data/stations";

type Mode = Station["type"];

// Satu keberangkatan yang berulang setiap hari
export type Departure = {
  id: string; // tanpa tanggal, mis. "trn-kn72"
  mode: Mode;
  operator: string;
  code: string;
  class: string;
  originId: string;
  destinationId: string;
  time: string; // jam lokal kota asal
  minutes: number;
  price: number;
  via: string[];
  facilities: string[];
};

const DAY_MINUTES = 24 * 60;
const stationById = new Map(stations.map((row) => [row.id, row]));
const cityById = new Map(cities.map((row) => [row.id, row]));

const station = (id: string) => {
  const row = stationById.get(id);
  if (!row) throw new Error(`Stasiun tidak dikenal: ${id}`);
  return row;
};
export const cityOf = (stationId: string) => cityById.get(station(stationId).cityId)!;

const toMinutes = (clock: string) => Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3));
const toClock = (minutes: number) => {
  const inDay = ((minutes % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;
  return `${String(Math.floor(inDay / 60)).padStart(2, "0")}:${String(inDay % 60).padStart(2, "0")}`;
};
const roundTo = (value: number, step: number) => Math.round(value / step) * step;

// ================= Rute demo =================

const DEMO = {
  TRAIN: { operator: "Kereta Nusa", code: "KN", facilities: ["AC", "Stopkontak", "Kereta makan"] },
  BUS: { operator: "Bus Sinar Lintas", code: "SL", facilities: ["AC", "Toilet", "Kursi rebah"] },
  PLANE: { operator: "Angkasa Satu", code: "AS", facilities: ["Kabin 7 kg", "Bagasi 20 kg"] },
} as const;

const firstStation = (cityId: string, mode: Mode) => stations.find((row) => row.cityId === cityId && row.type === mode)!.id;

function demoDepartures(): Departure[] {
  return routes.flatMap((route) => {
    const trip = (mode: Mode, offset: number, time: string, isReturn: boolean, executive = false): Departure => {
      const [minutes, price] = mode === "TRAIN" ? route.train : mode === "BUS" ? route.bus : route.plane!;
      const ends = [firstStation("jakarta", mode), firstStation(route.cityId, mode)];
      const [originId, destinationId] = isReturn ? ends.reverse() : ends;
      const { operator, code, facilities } = DEMO[mode];
      const number = route.number + offset;
      return {
        id: `trn-${code.toLowerCase()}${number}`,
        mode,
        operator,
        code: `${code} ${number}`,
        class: executive || mode === "BUS" ? "Eksekutif" : "Ekonomi",
        originId,
        destinationId,
        time,
        minutes,
        price: executive ? (price * 8) / 5 : price,
        via: mode === "PLANE" ? [] : isReturn ? [...route.via].reverse() : [...route.via],
        facilities: [...facilities],
      };
    };
    // Kota tanpa pesawat demo mendapat bus malam sebagai gantinya
    const third = (offset: number, time: string, isReturn: boolean) =>
      route.plane ? trip("PLANE", offset, time, isReturn) : trip("BUS", offset + 2, "20:00", isReturn);

    // 4 keberangkatan per arah per hari. Jam 08.00, 11.00, dan 12.30 dipakai skenario demo.
    return [
      trip("TRAIN", 0, "08:00", false),
      trip("BUS", 0, "11:00", false),
      third(0, "12:30", false),
      trip("TRAIN", 6, "18:00", false, true),
      trip("BUS", 1, "09:00", true),
      third(1, "14:00", true),
      trip("TRAIN", 1, "16:00", true),
      trip("TRAIN", 7, "18:30", true, true),
    ];
  });
}

// ================= Pesawat =================

function distanceKm(a: Station, b: Station): number {
  const rad = (degrees: number) => (degrees * Math.PI) / 180;
  const [lat1, lat2] = [rad(a.latitude!), rad(b.latitude!)];
  const h =
    Math.sin((lat2 - lat1) / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(rad(b.longitude! - a.longitude!) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

const FLIGHT_TIMES = ["06:30", "11:30", "16:00", "18:40", "15:00", "17:15"];
const TURNAROUND = 45;
const airportByCode = new Map(stations.filter((row) => row.type === "PLANE").map((row) => [row.code, row]));

function flightDepartures(): Departure[] {
  return flights.flatMap(([from, to, carriers], pair) => {
    const [a, b] = [airportByCode.get(from)!, airportByCode.get(to)!];
    const km = distanceKm(a, b);

    return carriers.flatMap((iata, slot) => {
      const airline = airlines[iata];
      const minutes = roundTo(airline.isAtr ? 30 + km / 7.5 : 35 + km / 12.5, 5);
      const start = toMinutes(FLIGHT_TIMES[slot]) + ((pair * 25) % 100); // digeser supaya jamnya tidak seragam
      const back = start + minutes + TURNAROUND + (cityOf(b.id).utcOffset - cityOf(a.id).utcOffset) * 60;
      const flight = (number: number, origin: Station, destination: Station, clock: number): Departure => ({
        id: `trn-${iata.toLowerCase()}${number}`,
        mode: "PLANE",
        operator: airline.name,
        code: `${iata} ${number}`,
        class: "Ekonomi",
        originId: origin.id,
        destinationId: destination.id,
        time: toClock(clock),
        minutes,
        price: roundTo((250_000 + km * 720) * airline.priceFactor, 10_000),
        via: [],
        facilities: ["Kabin 7 kg", `Bagasi ${airline.baggageKg} kg`],
      });
      return [flight(200 + pair * 2, a, b, start), flight(201 + pair * 2, b, a, back)];
    });
  });
}

// ================= Kereta, bus, dan travel =================

// Jakarta–Yogyakarta hanya memakai jadwal demo, kecuali Argo Lawu pagi ke arah Jakarta (SPEC.md bagian 2)
const isDemoPair = (from: string, to: string) => from === "jakarta" && to === "yogyakarta";
const isDemoReturn = (from: string, to: string, name: string) =>
  from === "yogyakarta" && to === "jakarta" && name !== "Argo Lawu";

function oneWay(service: Service, stops: Service["stops"], time: string, number: number): Departure[] {
  const total = stops[stops.length - 1][1];
  const first = cityOf(stops[0][0]);
  const placeName = (place: string) => (place.startsWith("sta-") ? cityOf(place).name : place);
  const bookable = stops.flatMap(([place, at], index) => (place.startsWith("sta-") ? [{ place, at, index }] : []));

  return bookable.flatMap((origin, i) =>
    bookable.slice(i + 1).flatMap((destination): Departure[] => {
      const [from, to] = [cityOf(origin.place), cityOf(destination.place)];
      if (isDemoPair(from.id, to.id) || isDemoReturn(from.id, to.id, service.name)) return [];

      const minutes = destination.at - origin.at;
      return [
        {
          // Satu perjalanan dijual per ruas, jadi ID-nya memuat kedua kota
          id: `trn-${service.code}${number}-${from.code}-${to.code}`.toLowerCase(),
          mode: service.mode,
          operator: service.operator,
          code: `${service.mode === "TRAIN" ? service.name : service.code} ${number}`, // mis. "Sancaka 83", "GH 10"
          class: service.class,
          originId: origin.place,
          destinationId: destination.place,
          time: toClock(toMinutes(time) + origin.at + (from.utcOffset - first.utcOffset) * 60),
          minutes,
          // Seperempat tarif dasar, sisanya menurut lama perjalanan
          price: roundTo(service.price * (0.25 + (0.75 * minutes) / total), 5_000),
          via: stops.slice(origin.index + 1, destination.index).map(([place]) => placeName(place)),
          facilities: service.facilities,
        },
      ];
    }),
  );
}

function serviceDepartures(): Departure[] {
  return services.flatMap((service) => {
    const total = service.stops[service.stops.length - 1][1];
    const reversed = service.stops.map(([place, at]) => [place, total - at] as const).reverse();
    return [
      ...service.departures.flatMap((time, i) => oneWay(service, service.stops, time, service.number + i * 2)),
      ...service.returns.flatMap((time, i) => oneWay(service, reversed, time, service.number + i * 2 + 1)),
    ];
  });
}

// Rute demo harus pertama: sisa kursinya dihitung dari urutan ini
export const dailyDepartures = (): Departure[] => [...demoDepartures(), ...flightDepartures(), ...serviceDepartures()];
