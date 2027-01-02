// Skema dan tipe katalog kota, transportasi, kamar hotel, dan tempat wisata.
import { z } from "zod";
import {
  clockSchema,
  dateSchema,
  dateTimeSchema,
  idSchema,
  peopleSchema,
  rupiahSchema,
  timeWindowSchema,
  travelModeSchema,
} from "./fields";

const cityId = idSchema.describe("ID kota dari daftar kota, mis. 'yogyakarta'");

export const citySchema = z.object({
  id: idSchema,
  name: z.string(),
  code: z.string().describe("Kode singkat untuk peta dan tiket, mis. 'YOG'"),
  province: z.string(),
  island: z.string().describe("Kelompok pulau, mis. 'Bali & Nusa Tenggara'"),
  utcOffset: z.number().int().min(7).max(9).describe("7 untuk WIB, 8 untuk WITA, 9 untuk WIT"),
  latitude: z.number(),
  longitude: z.number(),
});
export const citiesSchema = z.array(citySchema);
export type City = z.infer<typeof citySchema>;

export const transportQuerySchema = z.object({
  from: cityId,
  to: cityId,
  date: dateSchema.describe("Tanggal berangkat"),
  people: peopleSchema,
  mode: travelModeSchema.optional().describe("Kosongkan untuk semua moda"),
  timeWindow: timeWindowSchema.optional(),
});

export const transportSchema = z.object({
  id: idSchema,
  mode: travelModeSchema,
  operator: z.string(),
  code: z.string(),
  class: z.string(),
  from: z.string(),
  to: z.string(),
  via: z.array(z.string()).describe("Kota yang dilalui, berurutan"),
  facilities: z.array(z.string()),
  departAt: dateTimeSchema.describe("Jam lokal kota asal"),
  arriveAt: dateTimeSchema.describe("Jam lokal kota tujuan"),
  price: rupiahSchema.describe("Harga per orang"),
  totalPrice: rupiahSchema,
  seatsLeft: z.number().int().min(0),
});
export const transportsSchema = z.array(transportSchema);
export type Transport = z.infer<typeof transportSchema>;

export const hotelQuerySchema = z
  .object({ city: cityId, checkIn: dateSchema, checkOut: dateSchema, people: peopleSchema })
  .refine((q) => q.checkOut > q.checkIn, { path: ["checkOut"], message: "checkOut harus setelah checkIn" });

export const roomSchema = z.object({
  roomId: idSchema,
  hotel: z.string(),
  type: z.string().describe("Jenis penginapan, mis. 'Hotel' atau 'Resor'"),
  room: z.string(),
  area: z.string(),
  stars: z.number().int().min(1).max(5),
  rating: z.number().min(0).max(5).nullable().describe("Nilai tamu, angka contoh"),
  description: z.string(),
  facilities: z.array(z.string()),
  checkInTime: clockSchema,
  checkOutTime: clockSchema,
  roomsNeeded: z.number().int().min(1),
  roomsLeft: z.number().int().min(0),
  totalPrice: rupiahSchema,
});
export const roomsSchema = z.array(roomSchema);
export type Room = z.infer<typeof roomSchema>;

export const attractionQuerySchema = z.object({
  city: cityId,
  date: dateSchema.describe("Tanggal kunjungan"),
  people: peopleSchema,
});

export const attractionSchema = z.object({
  id: idSchema,
  name: z.string(),
  description: z.string(),
  openTime: clockSchema,
  closeTime: clockSchema,
  price: rupiahSchema.describe("Harga per orang"),
  totalPrice: rupiahSchema,
});
export const attractionsSchema = z.array(attractionSchema);
export type Attraction = z.infer<typeof attractionSchema>;
