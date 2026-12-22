import { z } from "zod";
import { attractionQuerySchema, hotelQuerySchema, transportQuerySchema } from "./catalog";
import { bundleRequestSchema, planRefSchema, updatePlanRequestSchema } from "./plan";
import { repairRequestSchema } from "./repair";

// Masukan 8 tool agen, memakai skema yang sama dengan endpoint setaranya.
// Membayar, menyetujui, menolak, dan refund sengaja tidak ada di sini.
export const toolInputSchemas = {
  list_cities: z.object({}),
  search_transports: transportQuerySchema,
  search_hotels: hotelQuerySchema,
  search_attractions: attractionQuerySchema,
  create_bundle: bundleRequestSchema,
  get_plan: planRefSchema,
  update_plan: updatePlanRequestSchema.extend(planRefSchema.shape),
  create_repairs: repairRequestSchema.extend(planRefSchema.shape),
};
export type ToolName = keyof typeof toolInputSchemas;
