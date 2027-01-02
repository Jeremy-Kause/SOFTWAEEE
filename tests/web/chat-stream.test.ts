// Pengujian helper transport useChat, penjaga PIN sisi browser, dan konversi UIMessage AI SDK 7.
import { describe, expect, it, vi } from "vitest";
import { isApiClientError } from "@/lib/api-client";
import {
  containsClientPin,
  createAgentChatFetch,
  extractLastUserText,
  maskPin,
  toolStepLabel,
  uiMessagesToChatTurns,
} from "@/lib/chat-stream";

describe("chat-stream", () => {
  it("containsClientPin menangkap PIN polos maupun dengan kata kunci tanpa false positive rupiah/tanggal", () => {
    expect(containsClientPin("123456")).toBe(true);
    expect(containsClientPin("123-456")).toBe(true);
    expect(containsClientPin("PIN saya 123 456 tolong bayar")).toBe(true);
    expect(containsClientPin("Budget Rp6.000.000 untuk tanggal 2027-02-05")).toBe(false);
    expect(containsClientPin("Halo, saya mau ke Jogja")).toBe(false);
  });

  it("menyamarkan PIN di layar tanpa mengubah angka lain", () => {
    expect(maskPin("PIN saya 123 456 tolong bayar")).toBe("PIN saya •••••• tolong bayar");
    expect(maskPin("Budget Rp6.000.000, PIN 123456")).toBe("Budget Rp6.000.000, PIN ••••••");
  });

  it("menyebut moda yang sedang dicari pada langkah kerja", () => {
    expect(toolStepLabel("search_transports", { mode: "TRAIN" })).toBe("Mencari kereta");
    expect(toolStepLabel("search_transports", { mode: "PLANE" })).toBe("Mencari pesawat");
    expect(toolStepLabel("search_transports", { from: "jakarta" })).toBe("Mencari kereta, pesawat, dan bus");
    expect(toolStepLabel("search_hotels")).toBe("Mencari hotel");
  });

  it("memisahkan teks sebelum dan sesudah langkah kerja menjadi paragraf sendiri", () => {
    const [turn] = uiMessagesToChatTurns([
      {
        id: "m1",
        role: "assistant",
        parts: [
          { type: "text", text: "Saya cek dulu." },
          { type: "tool-search_transports", toolCallId: "t1", state: "output-available", input: { mode: "BUS" }, output: [] },
          { type: "text", text: "Ada 2 bus." },
        ],
      },
    ]);

    expect(turn.content).toBe("Saya cek dulu.\n\nAda 2 bus.");
    expect(turn.steps?.[0].label).toBe("Mencari bus");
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
