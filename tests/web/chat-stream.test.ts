// Pengujian parser SSE streaming agen, helper transport useChat, dan konversi UIMessage AI SDK 7.
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { isApiClientError } from "@/lib/api-client";
import {
  consumeAgentStream,
  createAgentChatFetch,
  extractLastUserText,
  toolStepLabel,
  uiMessagesToChatTurns,
  type AgentStep,
  type BudgetErrorInfo,
} from "@/lib/chat-stream";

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

  it("mengonversi state live UIMessage AI SDK 7 (running, output-error, dynamic-tool, metadata)", () => {
    const turns = uiMessagesToChatTurns([
      {
        id: "m-pin",
        role: "assistant",
        metadata: { createdAt: "2026-12-30T00:00:00.000Z", pinWarning: true },
        parts: [{ type: "text", text: "PIN tidak diproses." }],
      },
      {
        id: "m-live",
        role: "assistant",
        metadata: { isError: true },
        parts: [
          { type: "tool-search_hotels", toolCallId: "tc-run-1", state: "input-streaming" },
          { type: "dynamic-tool", toolName: "list_cities", toolCallId: "tc-run-2", state: "input-available" },
          {
            type: "tool-create_bundle",
            toolCallId: "tc-budget",
            state: "output-available",
            output: { error: { code: "BUDGET_NOT_MET", cheapestTotal: 5_100_000, suggestions: ["Geser tanggal"] } },
          },
          { type: "tool-update_plan", toolCallId: "tc-err", state: "output-error", errorText: "INVALID_INPUT" },
        ],
      },
    ]);

    expect(turns[0]).toMatchObject({
      id: "m-pin",
      createdAt: "2026-12-30T00:00:00.000Z",
      pinWarning: true,
      content: "PIN tidak diproses.",
    });
    expect(turns[1]).toMatchObject({
      id: "m-live",
      isError: true,
      budgetError: { cheapestTotal: 5_100_000, suggestions: ["Geser tanggal"] },
      steps: [
        { id: "tc-run-1", tool: "search_hotels", status: "running" },
        { id: "tc-run-2", tool: "list_cities", status: "running" },
        { id: "tc-budget", tool: "create_bundle", status: "error", detail: "BUDGET_NOT_MET" },
        { id: "tc-err", tool: "update_plan", status: "error", detail: "INVALID_INPUT" },
      ],
    });
  });

  it("extractLastUserText mengambil teks dari pesan user terakhir", () => {
    expect(
      extractLastUserText([
        { role: "user", parts: [{ type: "text", text: "Pesan lama" }] },
        { role: "assistant", parts: [{ type: "text", text: "Balasan" }] },
        { role: "user", parts: [{ type: "text", text: "  Jogja " }, { type: "text", text: "5-7 Feb  " }] },
      ]),
    ).toBe("Jogja 5-7 Feb");
    expect(extractLastUserText([{ role: "assistant", parts: [{ type: "text", text: "Hai" }] }])).toBe("");
  });

  it("createAgentChatFetch memetakan 404, 401, dan payload JSON error ke ApiClientError", async () => {
    const fetch404 = createAgentChatFetch(vi.fn(async () => new Response("Not Found", { status: 404 })));
    await expect(fetch404("/api/chat")).rejects.toSatisfy(
      (err: unknown) => isApiClientError(err) && err.code === "ENDPOINT_UNAVAILABLE",
    );

    const fetch401 = createAgentChatFetch(vi.fn(async () => new Response("Unauthorized", { status: 401 })));
    await expect(fetch401("/api/chat")).rejects.toSatisfy(
      (err: unknown) => isApiClientError(err) && err.code === "UNAUTHORIZED",
    );

    const fetchJson = createAgentChatFetch(
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({
              status: "error",
              message: "Masukan tidak valid.",
              data: { code: "VALIDATION_ERROR" },
            }),
            { status: 400, headers: { "Content-Type": "application/json" } },
          ),
      ),
    );
    await expect(fetchJson("/api/chat")).rejects.toSatisfy(
      (err: unknown) =>
        isApiClientError(err) && err.code === "VALIDATION_ERROR" && err.message === "Masukan tidak valid.",
    );
  });
});
