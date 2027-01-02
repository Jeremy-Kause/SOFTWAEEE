// Kembangkan data induk menjadi baris katalog 90 hari. Tanpa angka acak, supaya hasilnya selalu sama.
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

export function generateCatalog() {
  const dates = Array.from({ length: DAYS }, (_, i) =>
    new Date(Date.parse(FIRST_DATE) + i * 86_400_000).toISOString().slice(0, 10),
  );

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
