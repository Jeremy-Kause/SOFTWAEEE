// Kembangkan template jadwal 7 hari ke seluruh rentang katalog (bawaan 90 hari, atau 31 hari s.d. 31 Januari). Tanpa angka acak.
import { attractions } from "../data/attractions";
import { cities } from "../data/cities";
import { DAYS, FIRST_DATE } from "../data/demo-routes";
import { hotels } from "../data/hotels";
import { stations } from "../data/stations";
import type { Prisma } from "../src/generated/prisma/client";
import { cityOf, dailyDepartures } from "./departures";

const FACILITIES = {
  basic: ["Wi-Fi", "Sarapan"],
  full: ["Wi-Fi", "Sarapan", "Kolam renang", "Parkir"],
  luxury: ["Wi-Fi", "Sarapan", "Kolam renang", "Parkir", "Spa", "Gym"],
};
const facilitiesOf = (stars: number) =>
  stars >= 5 ? FACILITIES.luxury : stars === 4 ? FACILITIES.full : FACILITIES.basic;

export const TEMPLATE_DAYS = 7;
export const JANUARY_DAYS = 31;

function expandWeeklyDates(days: number): string[] {
  const startMs = Date.parse(FIRST_DATE);
  const weekTemplate = Array.from({ length: TEMPLATE_DAYS }, (_, dayOfWeek) => dayOfWeek);
  const weeks = Math.ceil(days / TEMPLATE_DAYS);
  return Array.from({ length: weeks }, (_, week) => weekTemplate.map((offset) => week * TEMPLATE_DAYS + offset))
    .flat()
    .filter((day) => day < days)
    .map((day) => new Date(startMs + day * 86_400_000).toISOString().slice(0, 10));
}

export function generateCatalog(days = DAYS) {
  const dates = expandWeeklyDates(days);

  const transports = dailyDepartures().flatMap(({ id, time, minutes, ...departure }, index) => {
    const offset = cityOf(departure.originId).utcOffset;
    return dates.map((date, day): Prisma.TransportCreateManyInput => {
      const departAt = new Date(`${date}T${time}:00+0${offset}:00`);
      return {
        ...departure,
        id: `${id}-${date.replaceAll("-", "")}`,
        departAt,
        arriveAt: new Date(departAt.getTime() + minutes * 60_000),
        seatsLeft: 40 + ((day + (index % 4)) % 5) * 8, // cukup untuk 4 akun demo memesan hari yang sama
      };
    });
  });

  // Deluxe ditambah di akhir supaya urutan kamar lama, dan stoknya, tidak bergeser
  const rooms = [
    ...hotels.flatMap((hotel) => [
      { id: `room-${hotel.slug}-standard`, hotel, name: "Standard Room", capacity: 2, price: hotel.standardPrice },
      { id: `room-${hotel.slug}-family`, hotel, name: "Family Room", capacity: 4, price: hotel.familyPrice },
    ]),
    ...hotels
      .filter((hotel) => hotel.stars >= 4)
      .map((hotel) => ({
        id: `room-${hotel.slug}-deluxe`,
        hotel,
        name: "Deluxe Room",
        capacity: 2,
        price: Math.round((hotel.standardPrice * 1.3) / 10_000) * 10_000,
      })),
  ];

  return {
    cities,
    stations,
    transports,
    hotels: hotels.map(({ slug, standardPrice: _standard, familyPrice: _family, ...hotel }): Prisma.HotelCreateManyInput => ({
      ...hotel,
      id: `hotel-${slug}`,
      facilities: facilitiesOf(hotel.stars),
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
