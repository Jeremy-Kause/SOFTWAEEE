// Tool pembaca isi rencana.
import { toolInputSchemas } from "@buywaee/contracts";
import { tool } from "ai";
import type { PlanFunctions } from "./plan-functions";
import { toPlanResult } from "./plan-result";
import { toToolResult } from "./tool-result";

export const getPlanTool = (userId: string, getPlan: PlanFunctions["getPlan"]) =>
  tool({
    description: "Baca isi rencana terbaru: pesanan, total, gangguan, pesanan yang terdampak, dan pilihan perbaikan.",
    inputSchema: toolInputSchemas.get_plan,
    execute: ({ planId }) => toToolResult(async () => toPlanResult(await getPlan(userId, planId))),
  });
