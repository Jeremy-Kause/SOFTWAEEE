import { AppError } from "@buywaee/core";
import {
  APICallError,
  RetryError,
  createUIMessageStreamResponse,
  readUIMessageStream,
  simulateReadableStream,
  type UIMessageChunk,
} from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { describe, expect, it, vi } from "vitest";
import { mockModel, type MockStep } from "./helpers/mock-model";
import { mockPlans, readAll, runAgent } from "./helpers/run-agent";

const cities = vi.hoisted(() => [
  { id: "jakarta", name: "Jakarta" },
  { id: "yogyakarta", name: "Yogyakarta" },
]);
vi.mock("@buywaee/db", () => ({ db: { city: { findMany: async () => cities } } }));

const createBundle = {
  tool: "create_bundle",
  input: {
    from: "jakarta",
    to: "yogyakarta",
    startDate: "2027-02-05",
    endDate: "2027-02-07",
    adults: 2,
    childAges: [8, 5],
    budget: 6_000_000,
    modes: ["TRAIN"],
    hotelArea: "Malioboro",
  },
};
const listCities: MockStep = { text: ["Aku cek ", "kotanya dulu."], calls: [{ tool: "list_cities", input: {} }] };

// Tulis ulang potongan menjadi isi respons HTTP yang diterima browser
const toSse = (chunks: UIMessageChunk[]) =>
  createUIMessageStreamResponse({ stream: simulateReadableStream({ chunks }) }).text();

describe("streamAgent", () => {
  it("menjalankan tool beberapa langkah lalu menjawab", async () => {
    const model = mockModel(listCities, { calls: [createBundle] }, { text: ["Bundle siap."] });

    const { chunks } = await runAgent(model);
    const messages = await readAll(readUIMessageStream({ stream: simulateReadableStream({ chunks }) }));

    expect(model.doStreamCalls).toHaveLength(3);
    expect(messages.at(-1)?.parts.map((part) => part.type).filter((type) => type !== "step-start")).toEqual([
      "text",
      "tool-list_cities",
      "tool-create_bundle",
      "data-plan",
      "text",
    ]);
  });

  it("berhenti setelah 15 langkah", async () => {
    const model = mockModel({ calls: [{ tool: "list_cities", input: {} }] });

    await runAgent(model);

    expect(model.doStreamCalls).toHaveLength(15);
  });

  it.each([
    { tool: "create_bundle", input: createBundle.input },
    { tool: "update_plan", input: { planId: "p1", items: [{ type: "TRANSPORT", refId: "trn-kn72-20270205" }] } },
    { tool: "create_repairs", input: { planId: "p1" } },
  ])("mengirim data-plan setelah $tool berhasil", async (call) => {
    const { chunks } = await runAgent(mockModel({ calls: [call] }, { text: ["Selesai"] }));

    expect(chunks.filter((chunk) => chunk.type === "data-plan")).toEqual([
      { type: "data-plan", data: { planId: "p1" } },
    ]);
  });

  it("tidak mengirim data-plan kalau rencana hanya dibaca", async () => {
    const model = mockModel({ calls: [{ tool: "get_plan", input: { planId: "p1" } }] }, { text: ["Selesai"] });

    const { types } = await runAgent(model);

    expect(types).not.toContain("data-plan");
  });

  it("memberi model kesempatan memperbaiki masukan tool yang salah", async () => {
    const plans = mockPlans();
    const model = mockModel(
      { calls: [{ tool: "create_bundle", input: { ...createBundle.input, adults: "dua" } }] },
      { calls: [createBundle] },
      { text: ["Bundle siap."] },
    );

    const { types } = await runAgent(model, plans);

    expect(types).toContain("tool-input-error");
    expect(plans.createBundle).toHaveBeenCalledOnce();
    expect(types.filter((type) => type === "data-plan")).toHaveLength(1);
  });

  it("mengirim pesan yang aman kalau model gagal", async () => {
    const logError = vi.spyOn(console, "error").mockImplementation(() => {});
    const model = new MockLanguageModelV4({
      doStream: async () => {
        throw Object.assign(new Error("kuota habis"), { requestBodyValues: "isi percakapan" });
      },
    });

    const { chunks } = await runAgent(model);

    expect(chunks).toContainEqual({
      type: "error",
      errorText: "Agen sedang bermasalah. Coba lagi, atau cari sendiri lewat halaman Cari dan Pesan.",
    });
    expect(JSON.stringify(chunks)).not.toContain("kuota habis");
    // Isi percakapan tidak boleh masuk log
    expect(JSON.stringify(logError.mock.calls)).toContain("kuota habis");
    expect(JSON.stringify(logError.mock.calls)).not.toContain("isi percakapan");
    logError.mockRestore();
  });

  it("mengirim pesan kuota habis untuk APICallError 429 tanpa membocorkan error asli", async () => {
    const logError = vi.spyOn(console, "error").mockImplementation(() => {});
    const model = new MockLanguageModelV4({
      doStream: async () => {
        throw new APICallError({
          message: "RESOURCE_EXHAUSTED quota exceeded",
          url: "https://generativelanguage.googleapis.com",
          requestBodyValues: { prompt: "isi rahasia percakapan" },
          statusCode: 429,
          isRetryable: false,
        });
      },
    });

    const { chunks } = await runAgent(model);

    expect(chunks).toContainEqual({
      type: "error",
      errorText: "Kuota agen sedang habis. Coba lagi nanti, atau cari sendiri lewat halaman Cari dan Pesan.",
    });
    expect(JSON.stringify(chunks)).not.toMatch(/RESOURCE_EXHAUSTED|quota exceeded|isi rahasia/);
    expect(JSON.stringify(logError.mock.calls)).not.toContain("isi rahasia");
    logError.mockRestore();
  });

  it("mengirim pesan kuota habis untuk RetryError yang membungkus 429", async () => {
    const logError = vi.spyOn(console, "error").mockImplementation(() => {});
    const lastError = new APICallError({
      message: "RESOURCE_EXHAUSTED",
      url: "https://generativelanguage.googleapis.com",
      requestBodyValues: {},
      statusCode: 429,
      isRetryable: true,
    });
    const model = new MockLanguageModelV4({
      doStream: async () => {
        throw new RetryError({ message: "Failed after 3 attempts", reason: "maxRetriesExceeded", errors: [lastError] });
      },
    });

    const { chunks } = await runAgent(model);

    expect(chunks).toContainEqual({
      type: "error",
      errorText: "Kuota agen sedang habis. Coba lagi nanti, atau cari sendiri lewat halaman Cari dan Pesan.",
    });
    logError.mockRestore();
  });

  it("meneruskan system prompt ke model kalau diberikan", async () => {
    const model = mockModel({ text: ["Siap."] });
    const { streamAgent } = await import("@buywaee/agent");

    await readAll(
      streamAgent({
        model,
        userId: "u1",
        messages: [{ role: "user", content: "Halo" }],
        system: "Rencana yang sedang dibahas memiliki planId: p1.",
        plans: mockPlans(),
      }),
    );

    expect(model.doStreamCalls[0].prompt[0]).toEqual({
      role: "system",
      content: "Rencana yang sedang dibahas memiliki planId: p1.",
    });
  });

  it("memakai SYSTEM_PROMPT_V1 sebagai system prompt bawaan", async () => {
    const model = mockModel({ text: ["Siap."] });
    const { SYSTEM_PROMPT_V1, streamAgent } = await import("@buywaee/agent");

    await readAll(
      streamAgent({
        model,
        userId: "u1",
        messages: [{ role: "user", content: "Halo" }],
        plans: mockPlans(),
      }),
    );

    expect(model.doStreamCalls[0].prompt[0]).toMatchObject({
      role: "system",
      content: expect.stringContaining(SYSTEM_PROMPT_V1),
    });
  });
});

// Contoh untuk Frontend. Kalau bentuk stream sengaja diubah: npm test -- tests/agent -u
describe("contoh stream di Docs/chat-stream", () => {
  it("bundle berhasil", async () => {
    const model = mockModel(
      listCities,
      { calls: [createBundle] },
      { text: ["Ini bundle untuk kalian: ", "totalnya Rp4.700.000, ", "masih di bawah budget."] },
    );

    const { chunks } = await runAgent(model);

    await expect(await toSse(chunks)).toMatchFileSnapshot("../../Docs/chat-stream/bundle.sse");
  });

  it("budget tidak cukup", async () => {
    const plans = mockPlans();
    plans.createBundle.mockRejectedValueOnce(
      new AppError("BUDGET_NOT_MET", "Tidak ada bundle yang masuk budget", {
        cheapestTotal: 4_700_000,
        suggestions: ["Kurangi 1 malam menginap", "Berangkat hari Kamis"],
      }),
    );
    const model = mockModel(
      { calls: [{ ...createBundle, input: { ...createBundle.input, budget: 3_000_000 } }] },
      { text: ["Budgetnya belum cukup. ", "Kalian bisa mengurangi 1 malam atau berangkat hari Kamis."] },
    );

    const { chunks } = await runAgent(model, plans);

    await expect(await toSse(chunks)).toMatchFileSnapshot("../../Docs/chat-stream/budget-not-met.sse");
  });
});
