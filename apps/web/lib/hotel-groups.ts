// Kelompokkan tipe kamar per hotel, supaya satu hotel tidak tampil berulang di hasil pencarian.
import type { Room } from "@buywaee/contracts";
import type { Filter } from "@/lib/filters";

export type HotelGroup = Pick<
  Room,
  "hotel" | "type" | "area" | "stars" | "rating" | "description" | "facilities" | "checkInTime" | "checkOutTime"
> & { rooms: Room[] }; // termurah dulu

export function groupRooms(rooms: Room[]): HotelGroup[] {
  const groups = new Map<string, HotelGroup>();
  for (const room of rooms) {
    const { hotel, type, area, stars, rating, description, facilities, checkInTime, checkOutTime } = room;
    const info = { hotel, type, area, stars, rating, description, facilities, checkInTime, checkOutTime };
    groups.set(hotel, { ...info, rooms: [...(groups.get(hotel)?.rooms ?? []), room] });
  }
  return [...groups.values()];
}

const FILTERED_FACILITIES = ["Kolam renang", "Spa"]; // yang lain jarang menentukan pilihan

export const HOTEL_FILTERS: Filter<HotelGroup>[] = [
  { label: "Area", valuesOf: ({ area }) => [area] },
  { label: "Bintang", valuesOf: ({ stars }) => [String(stars)] },
  {
    label: "Fasilitas",
    valuesOf: ({ facilities }) => facilities.filter((facility) => FILTERED_FACILITIES.includes(facility)),
    needsAll: true,
  },
];

const COMPARE = {
  CHEAPEST: (a: HotelGroup, b: HotelGroup) => a.rooms[0].totalPrice - b.rooms[0].totalPrice,
  RATING: (a: HotelGroup, b: HotelGroup) => (b.rating ?? 0) - (a.rating ?? 0),
};
export type HotelSort = keyof typeof COMPARE;

export const sortHotels = (groups: HotelGroup[], by: HotelSort): HotelGroup[] => [...groups].sort(COMPARE[by]);
