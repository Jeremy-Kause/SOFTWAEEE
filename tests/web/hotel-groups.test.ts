// Pengujian pengelompokan tipe kamar per hotel beserta filter dan urutannya.
import type { Room } from "@buywaee/contracts";
import { describe, expect, it } from "vitest";
import { applyFilters, filterGroups } from "@/lib/filters";
import { groupRooms, HOTEL_FILTERS, sortHotels } from "@/lib/hotel-groups";

const room = (hotel: string, name: string, totalPrice: number, overrides: Partial<Room> = {}) =>
  ({
    roomId: `${hotel}-${name}`,
    hotel,
    room: name,
    area: "Malioboro",
    stars: 3,
    rating: 4.4,
    facilities: ["Wi-Fi", "Sarapan"],
    totalPrice,
    ...overrides,
  }) as Room;

// Urutannya seperti jawaban API: termurah dulu, tipe kamar dari beberapa hotel bercampur
const rooms = [
  room("Griya Malioboro", "Family Room", 1_500_000),
  room("Griya Malioboro", "Standard Room", 1_800_000),
  room("Pendopo Sosrowijayan", "Family Room", 2_200_000, { stars: 4, rating: 4.5, facilities: ["Wi-Fi", "Sarapan", "Kolam renang"] }),
  room("Griya Malioboro", "Deluxe Room", 2_300_000),
  room("Wisma Lereng Kaliurang", "Family Room", 2_500_000, { stars: 2, rating: null, area: "Kaliurang" }),
];

describe("groupRooms", () => {
  it("menulis tiap hotel sekali, dengan kamar termurah lebih dulu", () => {
    expect(groupRooms(rooms).map(({ hotel, rooms: types }) => [hotel, types.map(({ room: name }) => name)])).toEqual([
      ["Griya Malioboro", ["Family Room", "Standard Room", "Deluxe Room"]],
      ["Pendopo Sosrowijayan", ["Family Room"]],
      ["Wisma Lereng Kaliurang", ["Family Room"]],
    ]);
  });
});

describe("filter hotel", () => {
  it("menawarkan area, bintang, dan fasilitas yang membedakan hotelnya", () => {
    expect(filterGroups(HOTEL_FILTERS, groupRooms(rooms)).map(({ label, options }) => [label, options])).toEqual([
      ["Area", ["Kaliurang", "Malioboro"]],
      ["Bintang", ["2", "3", "4"]],
      ["Fasilitas", ["Kolam renang"]],
    ]);
  });

  it("tidak menawarkan fasilitas yang jarang menentukan pilihan, seperti parkir", () => {
    const withParking = groupRooms([...rooms, room("Hotel Tentrem", "Family Room", 9_000_000, { facilities: ["Parkir", "Gym", "Spa"] })]);

    expect(filterGroups(HOTEL_FILTERS, withParking).find(({ label }) => label === "Fasilitas")?.options).toEqual(["Kolam renang", "Spa"]);
  });

  it("mempersempit menurut area dan bintang", () => {
    const names = (selected: string[]) => applyFilters(HOTEL_FILTERS, groupRooms(rooms), selected).map(({ hotel }) => hotel);

    expect(names(["Malioboro"])).toEqual(["Griya Malioboro", "Pendopo Sosrowijayan"]);
    expect(names(["Malioboro", "4"])).toEqual(["Pendopo Sosrowijayan"]);
  });
});

describe("sortHotels", () => {
  it("mengurutkan menurut harga termurah atau nilai tamu, tanpa nilai paling akhir", () => {
    const order = (by: Parameters<typeof sortHotels>[1]) => sortHotels(groupRooms(rooms), by).map(({ hotel }) => hotel);

    expect(order("CHEAPEST")).toEqual(["Griya Malioboro", "Pendopo Sosrowijayan", "Wisma Lereng Kaliurang"]);
    expect(order("RATING")).toEqual(["Pendopo Sosrowijayan", "Griya Malioboro", "Wisma Lereng Kaliurang"]);
  });
});
