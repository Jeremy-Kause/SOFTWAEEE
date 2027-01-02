import { z } from "zod";

// Jenis kolom yang dipakai lintas endpoint. Teks di .describe() ikut ke openapi.yml dan ke model.
export const idSchema = z.string().min(1);
export const dateSchema = z.iso.date();
export const dateTimeSchema = z.iso.datetime({ offset: true });
export const clockSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
export const rupiahSchema = z.number().int().min(0).describe("Rupiah bulat");
export const pinSchema = z.string().regex(/^\d{6}$/).describe("PIN 6 angka");
export const travelModeSchema = z.enum(["TRAIN", "BUS", "PLANE"]);
export const timeWindowSchema = z
  .enum(["MORNING", "AFTERNOON", "EVENING"])
  // Tanpa menit seperti 11.59: model pernah menyalinnya sebagai jam berangkat
  .describe("Waktu berangkat: MORNING pagi, AFTERNOON siang sampai sore, EVENING malam");
export const adultsSchema = z.number().int().min(1).max(6).describe("Jumlah orang dewasa");
export const childAgesSchema = z.array(z.number().int().min(0).max(17)).max(5).describe("Usia setiap anak, mis. [8, 5]");
export const peopleSchema = z.coerce.number().int().min(1).max(6).describe("Jumlah orang berusia 3 tahun ke atas");
