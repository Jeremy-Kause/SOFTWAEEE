// Kembangkan data induk menjadi baris katalog 90 hari. Tanpa angka acak, supaya hasilnya selalu sama.
import { attractions, cities, DAYS, FIRST_DATE, hotels, routes, stations } from "../data/catalog";
import type { Prisma } from "../src/generated/prisma/client";

const OPERATORS = { TRAIN: "Kereta Nusa", BUS: "Bus Sinar Lintas", PLANE: "Angkasa Satu" } as const;
const CODES = { TRAIN: "KN", BUS: "SL", PLANE: "AS" } as const;

type Mode = keyof typeof OPERATORS;
type Route = (typeof routes)[number];
type Departure = { mode: Mode; number: number; time: string; class: string; minutes: number; price: number };

const train = (route: Route, offset: number, time: string, executive = false): Departure => ({
  mode: "TRAIN",
  number: route.number + offset,
  time,
  class: executive ? "Eksekutif" : "Ekonomi",
  minutes: route.train[0],
  price: executive ? (route.train[1] * 8) / 5 : route.train[1],
});
const bus = (route: Route, offset: number, time: string): Departure => ({
  mode: "BUS",
  number: route.number + offset,
  time,
  class: "Eksekutif",
  minutes: route.bus[0],
  price: route.bus[1],
});
// Kota tanpa bandara di daftar ini mendapat bus malam sebagai gantinya
const third = (route: Route, offset: number, time: string): Departure =>
  route.plane
    ? { mode: "PLANE", number: route.number + offset, time, class: "Ekonomi", minutes: route.plane[0], price: route.plane[1] }
    : bus(route, offset + 2, "20:00");

// 4 keberangkatan per arah per hari. Jam 08.00, 11.00, dan 12.30 dipakai skenario demo.
const outbound = (route: Route) => [
  train(route, 0, "08:00"),
  bus(route, 0, "11:00"),
  third(route, 0, "12:30"),
  train(route, 6, "18:00", true),
];
const inbound = (route: Route) => [
  bus(route, 1, "09:00"),
  third(route, 1, "14:00"),
  train(route, 1, "16:00"),
  train(route, 7, "18:30", true),
];

const stationOf = (cityId: string, mode: Mode) => {
  const station = stations.find((s) => s.cityId === cityId && s.type === mode);
  if (!station) throw new Error(`Tidak ada titik ${mode} di ${cityId}`);
  return station.id;
};

export function generateCatalog() {
  const dates = Array.from({ length: DAYS }, (_, i) =>
    new Date(Date.parse(FIRST_DATE) + i * 86_400_000).toISOString().slice(0, 10),
  );

  const transports: Prisma.TransportCreateManyInput[] = routes.flatMap((route) =>
    [
      { from: "jakarta", to: route.cityId, departures: outbound(route) },
      { from: route.cityId, to: "jakarta", departures: inbound(route) },
    ].flatMap(({ from, to, departures }) =>
      departures.flatMap((departure, slot) =>
        dates.map((date, day) => {
          const departAt = new Date(`${date}T${departure.time}:00+07:00`);
          return {
            id: `trn-${CODES[departure.mode].toLowerCase()}${departure.number}-${date.replaceAll("-", "")}`,
            mode: departure.mode,
            operator: OPERATORS[departure.mode],
            code: `${CODES[departure.mode]} ${departure.number}`,
            class: departure.class,
            originId: stationOf(from, departure.mode),
            destinationId: stationOf(to, departure.mode),
            departAt,
            arriveAt: new Date(departAt.getTime() + departure.minutes * 60_000),
            price: departure.price,
            seatsLeft: 40 + ((day + slot) % 5) * 8, // cukup untuk 4 akun demo memesan hari yang sama
          };
        }),
      ),
    ),
  );

  const rooms = hotels.flatMap((hotel) => [
    { id: `room-${hotel.slug}-standard`, hotel, name: "Standard Room", capacity: 2, price: hotel.standardPrice },
    { id: `room-${hotel.slug}-family`, hotel, name: "Family Room", capacity: 4, price: hotel.familyPrice },
  ]);

  return {
    cities,
    stations: [...stations],
    transports,
    hotels: hotels.map((hotel): Prisma.HotelCreateManyInput => ({
      id: `hotel-${hotel.slug}`,
      cityId: hotel.cityId,
      name: hotel.name,
      area: hotel.area,
      stars: hotel.stars,
      description: `${hotel.name} di kawasan ${hotel.area}, cocok untuk menginap bersama keluarga.`,
      facilities: hotel.stars >= 4 ? ["Wi-Fi", "Sarapan", "Kolam renang", "Parkir"] : ["Wi-Fi", "Sarapan"],
      checkInTime: "14:00",
      checkOutTime: "12:00",
      changeFee: hotel.stars >= 4 ? 350_000 : 250_000,
    })),
    rooms: rooms.map((room): Prisma.RoomCreateManyInput => ({
      id: room.id,
      hotelId: `hotel-${room.hotel.slug}`,
      name: room.name,
      capacity: room.capacity,
    })),
    roomNights: rooms.flatMap((room, i) =>
      dates.map((date, day): Prisma.RoomNightCreateManyInput => ({
        roomId: room.id,
        date: new Date(date),
        price: room.price,
        // Kamar contoh dipakai rencana semua akun demo, jadi stoknya dibuat cukup
        roomsLeft: room.id === "room-griya-family" ? 8 : 3 + ((i + day) % 6),
      })),
    ),
    attractions,
  };
}
