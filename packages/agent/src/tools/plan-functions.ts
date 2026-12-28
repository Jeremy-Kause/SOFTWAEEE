// Fungsi rencana yang dipanggil tool. Bentuknya sama dengan fungsi core di ARCHITECTURE.md bagian 2.
import type {
  bundleRequestSchema,
  Plan,
  repairRequestSchema,
  updatePlanRequestSchema,
} from "@buywaee/contracts";
import { AppError } from "@buywaee/core";
import type { z } from "zod";

export type PlanFunctions = {
  createBundle: (userId: string, request: z.infer<typeof bundleRequestSchema>) => Promise<Plan>;
  getPlan: (userId: string, planId: string) => Promise<Plan>;
  updatePlan: (userId: string, planId: string, request: z.infer<typeof updatePlanRequestSchema>) => Promise<Plan>;
  createRepairs: (userId: string, planId: string, request: z.infer<typeof repairRequestSchema>) => Promise<Plan>;
};

const pending = async () => {
  throw new AppError("INTERNAL_ERROR", "Penyusun rencana belum tersedia");
};

// shortcut: core belum punya fungsi ini; ganti dengan impor dari @buywaee/core setelah #64, #66, dan #75 masuk
export const pendingPlanFunctions: PlanFunctions = {
  createBundle: pending,
  getPlan: pending,
  updatePlan: pending,
  createRepairs: pending,
};
