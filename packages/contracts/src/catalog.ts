import { z } from "zod";
import {
  clockSchema,
  dateSchema,
  dateTimeSchema,
  idSchema,
  peopleSchema,
  rupiahSchema,
  travelModeSchema,
} from "./fields";

const cityId = idSchema.describe("ID kota dari daftar kota, mis. 'yogyakarta'");

export const citySchema = z.object({ id: idSchema, name: z.string() });
export const citiesSchema = z.array(citySchema);

export const transportQuerySchema = z.object({
  from: cityId,
  to: cityId,
  date: dateSchema.describe("Tanggal berangkat"),
  people: peopleSchema,
  mode: travelModeSchema.optional().describe("Kosongkan untuk semua moda"),
});

export const transportSchema = z.object({
  id: idSchema,
  mode: travelModeSchema,
  operator: z.string(),
  code: z.string(),
  class: z.string(),
  from: z.string(),
  to: z.string(),
  departAt: dateTimeSchema,
  arriveAt: dateTimeSchema,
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
  room: z.string(),
  area: z.string(),
  stars: z.number().int().min(1).max(5),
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
