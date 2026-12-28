// Fungsi rencana yang dipanggil tool. Bentuknya sama dengan fungsi core di ARCHITECTURE.md bagian 2.
import type {
  bundleRequestSchema,
  Plan,
  repairRequestSchema,
  updatePlanRequestSchema,
} from "@buywaee/contracts";
import { createBundle, createRepairs, getPlan, updatePlan } from "@buywaee/core";
import type { z } from "zod";

export type PlanFunctions = {
  createBundle: (userId: string, request: z.infer<typeof bundleRequestSchema>) => Promise<Plan>;
  getPlan: (userId: string, planId: string) => Promise<Plan>;
  updatePlan: (userId: string, planId: string, request: z.infer<typeof updatePlanRequestSchema>) => Promise<Plan>;
  createRepairs: (userId: string, planId: string, request: z.infer<typeof repairRequestSchema>) => Promise<Plan>;
};

export const corePlanFunctions: PlanFunctions = {
  createBundle,
  getPlan,
  updatePlan: (userId, planId, request) => updatePlan(userId, planId, request, "AGENT"),
  createRepairs: async (userId, planId, request) => {
    await createRepairs(userId, planId, request);
    // createRepairs hanya mengembalikan pilihannya, sedangkan tool mengembalikan Plan utuh
    return getPlan(userId, planId);
  },
};
