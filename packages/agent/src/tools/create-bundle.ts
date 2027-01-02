// Tool penyusun 1 bundle.
import { toolInputSchemas } from "@buywaee/contracts";
import { tool } from "ai";
import type { PlanFunctions } from "./plan-functions";
import { toPlanResult } from "./plan-result";
import { toToolResult } from "./tool-result";

export const createBundleTool = (userId: string, createBundle: PlanFunctions["createBundle"]) =>
  tool({
    description:
      "Susun dan simpan 1 bundle termurah yang jadwalnya cocok dan masuk budget: transportasi semua ruas, hotel di tiap kota menginap, dan tiket wisata. Untuk 1 kota isi to dan endDate; untuk beberapa kota isi legs. Bundle belum dibayar.",
    inputSchema: toolInputSchemas.create_bundle,
    execute: (input) => toToolResult(async () => toPlanResult(await createBundle(userId, input))),
  });
