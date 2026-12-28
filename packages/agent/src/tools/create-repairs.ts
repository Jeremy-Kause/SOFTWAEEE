// Tool penyusun pilihan perbaikan.
import { toolInputSchemas } from "@buywaee/contracts";
import { tool } from "ai";
import type { PlanFunctions } from "./plan-functions";
import { toPlanResult } from "./plan-result";
import { toToolResult } from "./tool-result";

export const createRepairsTool = (userId: string, createRepairs: PlanFunctions["createRepairs"]) =>
  tool({
    description:
      "Susun 1 rekomendasi dan sampai 2 alternatif untuk rencana yang terganggu. Pilihan sebelumnya tidak berlaku lagi. Pesanan belum berubah sampai pengguna menyetujuinya.",
    inputSchema: toolInputSchemas.create_repairs,
    execute: ({ planId, ...request }) =>
      toToolResult(async () => toPlanResult(await createRepairs(userId, planId, request))),
  });
