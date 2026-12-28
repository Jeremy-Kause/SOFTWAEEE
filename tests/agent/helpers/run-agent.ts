// Jalankan agen dengan model tiruan dan kumpulkan semua potongan stream-nya.
import { streamAgent, type PlanFunctions } from "@buywaee/agent";
import type { LanguageModel } from "ai";
import { vi } from "vitest";
import { rinaPlan } from "./plan";

export const mockPlans = () => ({
  createBundle: vi.fn<PlanFunctions["createBundle"]>(async () => rinaPlan),
  getPlan: vi.fn<PlanFunctions["getPlan"]>(async () => rinaPlan),
  updatePlan: vi.fn<PlanFunctions["updatePlan"]>(async () => rinaPlan),
  createRepairs: vi.fn<PlanFunctions["createRepairs"]>(async () => rinaPlan),
});

export async function readAll<T>(stream: ReadableStream<T>) {
  const values: T[] = [];
  const reader = stream.getReader();
  for (let next = await reader.read(); !next.done; next = await reader.read()) values.push(next.value);
  return values;
}

export async function runAgent(model: LanguageModel, plans: PlanFunctions = mockPlans()) {
  const stream = streamAgent({ model, userId: "u1", messages: [{ role: "user", content: "Halo" }], plans });
  const chunks = await readAll(stream);
  const outputs = chunks.flatMap((chunk) => (chunk.type === "tool-output-available" ? [chunk.output] : []));
  return { chunks, outputs, types: chunks.map((chunk) => chunk.type) };
}
