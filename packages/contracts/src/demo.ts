// Skema permintaan simulasi gangguan untuk endpoint demo.
import { z } from "zod";
import { idSchema } from "./fields";
import { disruptionTypeSchema } from "./repair";

export const disruptRequestSchema = z
  .object({
    itemId: idSchema.describe("Pesanan transportasi pada rencana ACTIVE"),
    type: disruptionTypeSchema,
    delayMinutes: z.number().int().min(1).nullable().optional().describe("Wajib untuk DELAYED"),
  })
  .refine((body) => body.type !== "DELAYED" || body.delayMinutes != null, {
    path: ["delayMinutes"],
    message: "delayMinutes wajib untuk DELAYED",
  });
export type DisruptRequest = z.infer<typeof disruptRequestSchema>;
