// Skema dan tipe rencana perjalanan, item pesanan, pembayaran, serta ringkasan rencana.
import { z } from "zod";
import {
  adultsSchema,
  childAgesSchema,
  dateSchema,
  dateTimeSchema,
  idSchema,
  pinSchema,
  rupiahSchema,
  timeWindowSchema,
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
  mode: travelModeSchema.nullable().describe("Null untuk hotel dan wisata"),
  fromCity: z.string().nullable().describe("Kota asal transportasi; null untuk hotel dan wisata"),
  city: z.string().describe("Kota tujuan transportasi, atau kota tempat hotel dan wisata berada"),
  startAt: dateTimeSchema.describe("Jam lokal"),
  endAt: dateTimeSchema.describe("Jam lokal"),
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

export const planSummarySchema = planSchema
  .pick({ id: true, title: true, status: true, startDate: true, endDate: true, total: true })
  .extend({ isFinished: z.boolean().describe("Sudah dibayar dan tanggal pulangnya sudah lewat") });
export const planSummariesSchema = z.array(planSummarySchema);
export type PlanSummary = z.infer<typeof planSummarySchema>;

export const planItemInputSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("TRANSPORT"), refId: idSchema }),
  z.object({ type: z.literal("HOTEL"), refId: idSchema, checkIn: dateSchema, checkOut: dateSchema }),
  z.object({ type: z.literal("ATTRACTION"), refId: idSchema, date: dateSchema }),
]);
export type PlanItemInput = z.infer<typeof planItemInputSchema>;

const trip = {
  from: idSchema.describe("ID kota asal"),
  to: idSchema.describe("ID kota tujuan"),
  startDate: dateSchema,
  endDate: dateSchema.describe("Tanggal pulang"),
  adults: adultsSchema,
  childAges: childAgesSchema,
};
const returnsAfterStart = (body: { startDate: string; endDate?: string }) =>
  !body.endDate || body.endDate >= body.startDate;
const returnError = { path: ["endDate"], message: "Tanggal pulang tidak boleh sebelum tanggal pergi" };
const maxSixPassengers = (body: { adults: number; childAges: number[] }) =>
  body.adults + body.childAges.length <= 6;
const maxPassengersError = { path: ["adults"], message: "Jumlah seluruh penumpang maksimal 6 orang" };

const hotelAreaSchema = z.string().min(1).describe("Area menginap, mis. 'Malioboro'");

export const tripLegSchema = z.object({
  to: idSchema.describe("ID kota tujuan ruas ini"),
  nights: z.number().int().min(0).max(14).describe("Malam menginap di kota itu; 0 untuk transit dan ruas terakhir"),
  mode: travelModeSchema
    .optional()
    .describe("Moda yang diminta untuk ruas ini, mis. 'naik kereta' berarti TRAIN. Kosongkan hanya kalau tidak disebut"),
  timeWindow: timeWindowSchema.optional(),
  hotelArea: hotelAreaSchema.optional(),
});
export type TripLegInput = z.infer<typeof tripLegSchema>;

type Legs = { from: string; to?: string; endDate?: string; legs?: TripLegInput[] };

export const bundleRequestSchema = z
  .object({
    ...trip,
    to: trip.to.optional(),
    endDate: trip.endDate.optional(),
    budget: rupiahSchema.describe("Total untuk semua orang"),
    modes: z.array(travelModeSchema).min(1).optional().describe("Kosongkan untuk semua moda"),
    hotelArea: hotelAreaSchema.optional(),
    legs: z
      .array(tripLegSchema)
      .min(2)
      .max(8)
      .optional()
      .describe(
        "Khusus perjalanan beberapa kota: semua ruas berurutan sejak `from`, termasuk ruas pulang. Kalau diisi, to, endDate, modes, dan hotelArea tidak dipakai.",
      ),
    includeAttraction: z.boolean().optional().describe("false kalau pengguna tidak mau tiket wisata"),
    notes: z.string().max(500).optional().describe("Keinginan lain dalam kalimat bebas"),
  })
  .refine(returnsAfterStart, returnError)
  .refine(maxSixPassengers, maxPassengersError)
  .refine(({ to, endDate, legs }: Legs) => Boolean(legs || (to && endDate)), {
    path: ["to"],
    message: "Isi to dan endDate untuk 1 kota, atau legs untuk beberapa kota",
  })
  .refine(({ legs }: Legs) => !legs || (legs[legs.length - 1].nights === 0 && legs.some(({ nights }) => nights > 0)), {
    path: ["legs"],
    message: "Ruas terakhir harus 0 malam, dan minimal satu kota disinggahi untuk menginap",
  })
  .refine(({ from, legs }: Legs) => !legs?.some(({ to }, i) => to === (i ? legs[i - 1].to : from)), {
    path: ["legs"],
    message: "Dua kota berurutan tidak boleh sama",
  });
export type BundleRequest = z.infer<typeof bundleRequestSchema>;

export const createPlanRequestSchema = z
  .object({ ...trip, budget: rupiahSchema.nullable(), items: z.array(planItemInputSchema).min(1) })
  .refine(returnsAfterStart, returnError)
  .refine(maxSixPassengers, maxPassengersError);
export type CreatePlanRequest = z.infer<typeof createPlanRequestSchema>;

export const updatePlanRequestSchema = z.object({
  items: z.array(planItemInputSchema).min(1).describe("Daftar lengkap; daftar lama diganti seluruhnya"),
});
export type UpdatePlanRequest = z.infer<typeof updatePlanRequestSchema>;

export const payRequestSchema = z.object({
  expectedTotal: rupiahSchema.describe("Total yang sedang dilihat pengguna"),
  pin: pinSchema,
  passengers: z.array(passengerSchema).min(1),
});
export type PayRequest = z.infer<typeof payRequestSchema>;

export const budgetNotMetSchema = z.object({
  code: z.literal("BUDGET_NOT_MET"),
  cheapestTotal: rupiahSchema,
  suggestions: z.array(z.string()),
});

export const planRefSchema = z.object({ planId: idSchema });
export type PlanRef = z.infer<typeof planRefSchema>;
