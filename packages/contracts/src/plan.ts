import { z } from "zod";
import {
  adultsSchema,
  childAgesSchema,
  dateSchema,
  dateTimeSchema,
  idSchema,
  pinSchema,
  rupiahSchema,
  travelModeSchema,
} from "./fields";
import { disruptionSchema, repairOptionSchema } from "./repair";

export const planStatusSchema = z.enum(["DRAFT", "ACTIVE", "DISRUPTED"]);
export const itemTypeSchema = z.enum(["TRANSPORT", "HOTEL", "ATTRACTION"]);
export const itemStatusSchema = z.enum(["ACTIVE", "DISRUPTED", "AFFECTED", "REPLACED", "CANCELED"]);

export const planItemSchema = z.object({
  id: idSchema,
  type: itemTypeSchema,
  refId: idSchema.describe("ID keberangkatan, tipe kamar, atau tempat wisata"),
  title: z.string(),
  startAt: dateTimeSchema,
  endAt: dateTimeSchema,
  quantity: z.number().int().min(1),
  price: rupiahSchema,
  status: itemStatusSchema,
  statusReason: z.string().nullable(),
  dependsOnItemId: idSchema.nullable(),
  bookingCode: z.string().nullable(),
});
export type PlanItem = z.infer<typeof planItemSchema>;

export const passengerSchema = z.object({
  fullName: z.string().trim().min(1).max(100),
  age: z.number().int().min(0).max(120).describe("Usia saat berangkat"),
});

export const planEventSchema = z.object({
  actor: z.enum(["USER", "AGENT", "SYSTEM"]),
  message: z.string(),
  createdAt: dateTimeSchema,
});

export const planSchema = z.object({
  id: idSchema,
  title: z.string(),
  status: planStatusSchema,
  from: z.string(),
  to: z.string(),
  startDate: dateSchema,
  endDate: dateSchema,
  adults: adultsSchema,
  childAges: childAgesSchema,
  budget: rupiahSchema.nullable(),
  total: rupiahSchema,
  summary: z.string().nullable(),
  items: z.array(planItemSchema),
  passengers: z.array(passengerSchema),
  disruption: disruptionSchema.nullable(),
  repairOptions: z.array(repairOptionSchema).max(3),
  history: z.array(planEventSchema),
});
export type Plan = z.infer<typeof planSchema>;

export const planSummarySchema = planSchema.pick({
  id: true,
  title: true,
  status: true,
  startDate: true,
  endDate: true,
  total: true,
});
export const planSummariesSchema = z.array(planSummarySchema);

export const planItemInputSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("TRANSPORT"), refId: idSchema }),
  z.object({ type: z.literal("HOTEL"), refId: idSchema, checkIn: dateSchema, checkOut: dateSchema }),
  z.object({ type: z.literal("ATTRACTION"), refId: idSchema, date: dateSchema }),
]);

const trip = {
  from: idSchema.describe("ID kota asal"),
  to: idSchema.describe("ID kota tujuan"),
  startDate: dateSchema,
  endDate: dateSchema.describe("Tanggal pulang"),
  adults: adultsSchema,
  childAges: childAgesSchema,
};
const returnsAfterStart = (body: { startDate: string; endDate: string }) => body.endDate >= body.startDate;
const returnError = { path: ["endDate"], message: "Tanggal pulang tidak boleh sebelum tanggal pergi" };

export const bundleRequestSchema = z
  .object({
    ...trip,
    budget: rupiahSchema.describe("Total untuk semua orang"),
    modes: z.array(travelModeSchema).min(1).optional().describe("Kosongkan untuk semua moda"),
    hotelArea: z.string().min(1).optional().describe("Area menginap, mis. 'Malioboro'"),
    notes: z.string().max(500).optional().describe("Keinginan lain dalam kalimat bebas"),
  })
  .refine(returnsAfterStart, returnError);

export const createPlanRequestSchema = z
  .object({ ...trip, budget: rupiahSchema.nullable(), items: z.array(planItemInputSchema).min(1) })
  .refine(returnsAfterStart, returnError);

export const updatePlanRequestSchema = z.object({
  items: z.array(planItemInputSchema).min(1).describe("Daftar lengkap; daftar lama diganti seluruhnya"),
});

export const payRequestSchema = z.object({
  expectedTotal: rupiahSchema.describe("Total yang sedang dilihat pengguna"),
  pin: pinSchema,
  passengers: z.array(passengerSchema).min(1),
});

export const budgetNotMetSchema = z.object({
  code: z.literal("BUDGET_NOT_MET"),
  cheapestTotal: rupiahSchema,
  suggestions: z.array(z.string()),
});

export const planRefSchema = z.object({ planId: idSchema });
