// Pengujian parser SSE streaming agen terhadap contoh resmi Docs/chat-stream dan konversi riwayat UIMessage.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { consumeAgentStream, toolStepLabel, uiMessagesToChatTurns, type AgentStep, type BudgetErrorInfo } from "@/lib/chat-stream";

function toStream(text: string, chunkSize = 37): ReadableStream<Uint8Array> {
  const bytes = new TextEncoder().encode(text);
  return new ReadableStream({
    start(controller) {
      for (let offset = 0; offset < bytes.length; offset += chunkSize) {
        controller.enqueue(bytes.subarray(offset, offset + chunkSize));
      }
      controller.close();
    },
  });
}

describe("chat-stream", () => {
  it("mem-parsing stream contoh Docs/chat-stream/bundle.sse (teks, langkah tool, dan data-plan)", async () => {
    const raw = readFileSync("Docs/chat-stream/bundle.sse", "utf8");
    let text = "";
    const steps: AgentStep[] = [];
    const planIds: string[] = [];

    await consumeAgentStream(toStream(raw), {
      onTextDelta: (delta) => {
        text += delta;
      },
      onToolStart: (step) => steps.push(step),
      onToolDone: (id, meta) => {
        const target = steps.find((s) => s.id === id);
        if (target) target.status = meta?.status ?? "done";
      },
      onPlanId: (id) => planIds.push(id),
    });

    expect(text).toBe("Aku cek kotanya dulu.Ini bundle untuk kalian: totalnya Rp4.700.000, masih di bawah budget.");
    expect(steps.map((s) => ({ tool: s.tool, status: s.status }))).toEqual([
      { tool: "list_cities", status: "done" },
      { tool: "create_bundle", status: "done" },
    ]);
    expect(planIds).toEqual(["p1"]);
  });

  it("menangkap detail BUDGET_NOT_MET dari stream contoh Docs/chat-stream/budget-not-met.sse", async () => {
    const raw = readFileSync("Docs/chat-stream/budget-not-met.sse", "utf8");
    let capturedBudget: BudgetErrorInfo | undefined;
    const steps: AgentStep[] = [];

    await consumeAgentStream(toStream(raw), {
      onToolStart: (step) => steps.push(step),
      onToolDone: (id, meta) => {
        const target = steps.find((s) => s.id === id);
        if (target) {
          target.status = meta?.status ?? "done";
          target.detail = meta?.detail;
        }
        if (meta?.budgetError) capturedBudget = meta.budgetError;
      },
    });

    expect(steps[0]).toMatchObject({ tool: "create_bundle", status: "error", detail: "BUDGET_NOT_MET" });
    expect(capturedBudget).toEqual({
      cheapestTotal: 4_700_000,
      suggestions: ["Kurangi 1 malam menginap", "Berangkat hari Kamis"],
    });
  });

  it("mengonversi riwayat UIMessage menjadi ChatTurn beserta langkah tool dan planId", () => {
    const turns = uiMessagesToChatTurns([
      { id: "m1", role: "user", parts: [{ type: "text", text: "Jogja 5-7 Feb" }] },
      {
        id: "m2",
        role: "assistant",
        parts: [
          { type: "tool-create_bundle", toolCallId: "tc-1", output: { id: "p1" } },
          { type: "data-plan", data: { planId: "p1" } },
          { type: "text", text: "Bundle siap ditinjau." },
        ],
      },
    ]);

    expect(turns).toHaveLength(2);
    expect(turns[0]).toMatchObject({ role: "user", content: "Jogja 5-7 Feb" });
    expect(turns[1]).toMatchObject({
      role: "assistant",
      content: "Bundle siap ditinjau.",
      planId: "p1",
      steps: [{ id: "tc-1", tool: "create_bundle", label: toolStepLabel("create_bundle"), status: "done" }],
    });
  });
});
