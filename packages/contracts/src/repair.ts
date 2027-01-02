import { z } from "zod";
import { dateTimeSchema, idSchema, pinSchema, rupiahSchema, travelModeSchema } from "./fields";

export const disruptionTypeSchema = z.enum(["CANCELED", "DELAYED"]);

export const disruptionSchema = z.object({
  id: idSchema,
  itemId: idSchema,
  type: disruptionTypeSchema,
  delayMinutes: z.number().int().min(1).nullable(),
  reason: z.string(),
});

export const repairChangeSchema = z.object({
  itemId: idSchema,
  action: z.enum(["REPLACE", "UPDATE"]),
  mode: travelModeSchema.nullable().describe("Moda pengganti; null kalau bukan transportasi"),
  before: z.string(),
  after: z.string(),
  newPrice: rupiahSchema,
  fee: rupiahSchema,
});

export const repairOptionSchema = z.object({
  id: idSchema,
  label: z.enum(["CHEAPEST", "FASTEST", "COMFORTABLE", "MANUAL", "KEEP"]),
  isRecommended: z.boolean(),
  reason: z.string(),
  notes: z.array(z.string()),
  priceDiff: z.number().int().describe("Minus berarti uang kembali ke saldo"),
  newTotal: rupiahSchema,
  expiresAt: dateTimeSchema,
  changes: z.array(repairChangeSchema),
});
export type RepairOption = z.infer<typeof repairOptionSchema>;

export const repairRequestSchema = z.object({
  avoidModes: z.array(travelModeSchema).optional().describe("Moda yang ditolak pengguna"),
  departAfter: dateTimeSchema.nullable().optional().describe("Jam berangkat paling awal"),
  transportId: idSchema.nullable().optional().describe("Pengganti pilihan pengguna sendiri"),
});
export type RepairRequest = z.infer<typeof repairRequestSchema>;

// Dipakai endpoint yang membayar atau membatalkan: setujui perbaikan dan refund
export const pinRequestSchema = z.object({ pin: pinSchema });
export type PinRequest = z.infer<typeof pinRequestSchema>;
