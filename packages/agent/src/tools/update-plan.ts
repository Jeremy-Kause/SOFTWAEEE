// Tool pengubah isi rencana yang belum dibayar.
import { toolInputSchemas } from "@buywaee/contracts";
import { tool } from "ai";
import type { PlanFunctions } from "./plan-functions";
import { toPlanResult } from "./plan-result";
import { toToolResult } from "./tool-result";

export const updatePlanTool = (userId: string, updatePlan: PlanFunctions["updatePlan"]) =>
  tool({
    description:
      "Ubah isi rencana yang belum dibayar. Kirim daftar pesanan lengkap, termasuk yang tidak berubah, karena daftar lama diganti seluruhnya.",
    inputSchema: toolInputSchemas.update_plan,
    execute: ({ planId, ...request }) =>
      toToolResult(async () => toPlanResult(await updatePlan(userId, planId, request))),
  });
