import { randomUUID } from "node:crypto";
import { createPlan } from "@buywaee/core";
import { APICallError } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/chat/route";
import { mockModel } from "../agent/helpers/mock-model";
import { plans, resetDb, transports } from "../helpers/plan-db";
import { manualPlan, OTHER_USER, USER } from "../helpers/rina";

type ChatRow = { id: string; userId: string; planId: string | null; messages: unknown[]; updatedAt: Date };
type DisruptionRow = {
  id: string;
  planItemId: string;
  type: "CANCELED" | "DELAYED";
  delayMinutes: number | null;
  reason: string;
  status: "OPEN" | "RESOLVED";
  options: RepairOptionRow[];
};
type RepairOptionRow = {
  id: string;
  disruptionId: string;
  label: string;
  isRecommended: boolean;
  reason: string;
  notes: string[];
  priceDiff: number;
  status: "PROPOSED" | "APPROVED" | "REJECTED";
  expiresAt: Date;
  changes: {
    planItemId: string;
    action: "REPLACE" | "UPDATE";
    transportId: string | null;
    startAt: Date | null;
    endAt: Date | null;
    newPrice: number;
    fee: number;
    transport: (typeof transports)[number] | null;
    planItem: unknown;
  }[];
};

const { getSession, createGemini, chats, disruptions, repairOptions } = vi.hoisted(() => ({
  getSession: vi.fn(),
  createGemini: vi.fn(),
  chats: [] as ChatRow[],
  disruptions: [] as DisruptionRow[],
  repairOptions: [] as RepairOptionRow[],
}));

vi.mock("@/lib/auth", () => ({ auth: { api: { getSession } } }));
vi.mock("@buywaee/agent", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@buywaee/agent")>()),
  createGemini,
}));
vi.mock("@buywaee/db", async () => {
  const { planDb } = await import("../helpers/plan-db");
  const findItem = (itemId: string) => plans.flatMap((plan) => plan.items).find((item) => item.id === itemId)!;
  const localDb = {
    ...planDb,
    chat: {
      findUnique: vi.fn(async ({ where }: { where: { id: string } }) => chats.find((row) => row.id === where.id) ?? null),
      findFirst: vi.fn(
        async ({ where }: { where: { id: string; userId: string } }) =>
          chats.find((row) => row.id === where.id && row.userId === where.userId) ?? null,
      ),
      upsert: vi.fn(
        async ({
          where,
          create,
          update,
        }: {
          where: { id: string };
          create: Omit<ChatRow, "updatedAt">;
          update: Pick<ChatRow, "planId" | "messages">;
        }) => {
          const existing = chats.find((row) => row.id === where.id);
          if (existing) {
            Object.assign(existing, update, { updatedAt: new Date() });
            return existing;
          }
          const created = { ...create, updatedAt: new Date() };
          chats.push(created);
          return created;
        },
      ),
    },
    disruption: {
      updateMany: vi.fn(async ({ where }: { where: { id: string; status: string } }) => {
        const found = disruptions.filter((row) => row.id === where.id && row.status === where.status);
        return { count: found.length };
      }),
    },
    repairOption: {
      updateMany: vi.fn(
        async ({ where, data }: { where: { disruptionId: string; status: string }; data: { status: "REJECTED" } }) => {
          const found = repairOptions.filter((row) => row.disruptionId === where.disruptionId && row.status === where.status);
          found.forEach((row) => (row.status = data.status));
          return { count: found.length };
        },
      ),
      create: vi.fn(
        async ({
          data,
        }: {
          data: Omit<RepairOptionRow, "id" | "changes"> & {
            changes: { create: Omit<RepairOptionRow["changes"][number], "transport" | "planItem">[] };
          };
        }) => {
          const row: RepairOptionRow = {
            id: randomUUID(),
            disruptionId: data.disruptionId,
            label: data.label,
            isRecommended: data.isRecommended,
            reason: data.reason,
            notes: data.notes,
            priceDiff: data.priceDiff,
            status: data.status,
            expiresAt: data.expiresAt,
            changes: data.changes.create.map((change) => {
              const planItem = findItem(change.planItemId);
              const transport = change.transportId
                ? (transports.find((t) => t.id === change.transportId) ?? null)
                : null;
              return {
                ...change,
                transport,
                planItem: {
                  ...planItem,
                  transport: transports.find((t) => t.id === planItem.transportId) ?? null,
                },
              };
            }),
          };
          repairOptions.push(row);
          const disruption = disruptions.find((d) => d.id === data.disruptionId);
          if (disruption) disruption.options.push(row);
          return row;
        },
      ),
    },
    $transaction: vi.fn(async (run: (tx: unknown) => unknown) => run(localDb)),
  };
  return { db: localDb };
});

const CHAT_ID = "44444444-4444-4444-8444-444444444444";
const UNKNOWN_PLAN = "33333333-3333-4333-8333-333333333333";

const call = (body: unknown) =>
  POST(new Request("http://localhost/api/chat", { method: "POST", body: JSON.stringify(body) }));

const parseSse = (raw: string) =>
  raw
    .split("\n\n")
    .map((block) => block.trim())
    .filter((block) => block.startsWith("data: "))
    .map((block) => block.slice(6))
    .map((payload) => (payload === "[DONE]" ? { type: "[DONE]" } : (JSON.parse(payload) as { type: string; [key: string]: unknown })));

const bundleInput = {
  from: "jakarta",
  to: "yogyakarta",
  startDate: "2027-02-05",
  endDate: "2027-02-07",
  adults: 2,
  childAges: [8, 5],
  budget: 6_000_000,
  modes: ["TRAIN"],
  hotelArea: "Malioboro",
};

beforeEach(() => {
  resetDb();
  chats.length = 0;
  disruptions.length = 0;
  repairOptions.length = 0;
  getSession.mockReset().mockResolvedValue({ user: { id: USER } });
  createGemini.mockReset();
});

describe("POST /api/chat", () => {
  it("mengirim stream sesuai format T1-08, menyusun bundle, dan menyimpan percakapan", async () => {
    const model = mockModel(
      { text: ["Aku cek kotanya dulu."], calls: [{ tool: "list_cities", input: {} }] },
      { calls: [{ tool: "create_bundle", input: bundleInput }] },
      { text: ["Bundle siap."] },
    );
    createGemini.mockReturnValue(model);

    const response = await call({
      chatId: CHAT_ID,
      planId: null,
      userId: OTHER_USER,
      message: "Liburan ke Jogja 5–7 Februari berempat, anak 8 dan 5 tahun, budget 6 juta",
    });

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/event-stream");
    expect(response.headers.get("x-vercel-ai-ui-message-stream")).toBe("v1");

    const chunks = parseSse(await response.text());
    const savedPlan = plans[0];
    expect(savedPlan).toMatchObject({ userId: USER, status: "DRAFT" });
    expect(chunks.map((chunk) => chunk.type)).toContain("start");
    expect(chunks.map((chunk) => chunk.type)).toContain("tool-input-available");
    expect(chunks.map((chunk) => chunk.type)).toContain("tool-output-available");
    expect(chunks.map((chunk) => chunk.type)).toContain("finish");
    expect(chunks.at(-1)?.type).toBe("[DONE]");
    expect(chunks.filter((chunk) => chunk.type === "data-plan")).toEqual([
      { type: "data-plan", data: { planId: savedPlan.id } },
    ]);

    expect(chats).toHaveLength(1);
    expect(chats[0]).toMatchObject({ id: CHAT_ID, userId: USER, planId: savedPlan.id });
    expect(chats[0].messages).toHaveLength(2);
    const assistant = chats[0].messages[1] as { role: string; parts: { type: string }[] };
    expect(assistant.role).toBe("assistant");
    expect(assistant.parts.map((part) => part.type)).toEqual(
      expect.arrayContaining(["text", "tool-list_cities", "tool-create_bundle", "data-plan"]),
    );
  });

  it("memuat riwayat percakapan saat giliran berikutnya dan mengubah rencana dengan actor AGENT", async () => {
    const plan = await createPlan(USER, manualPlan);
    chats.push({
      id: CHAT_ID,
      userId: USER,
      planId: plan.id,
      messages: [
        { id: "m1", role: "user", parts: [{ type: "text", text: "Susun liburan ke Jogja" }] },
        { id: "m2", role: "assistant", parts: [{ type: "text", text: "Bundle sudah siap." }] },
      ],
      updatedAt: new Date(),
    });
    const model = mockModel(
      {
        calls: [
          {
            tool: "update_plan",
            input: { planId: plan.id, items: manualPlan.items },
          },
        ],
      },
      { text: ["Rencana sudah diubah."] },
    );
    createGemini.mockReturnValue(model);

    const response = await call({ chatId: CHAT_ID, planId: null, message: "Pulangnya sore saja" });

    expect(response.status).toBe(200);
    const chunks = parseSse(await response.text());
    expect(chunks.filter((chunk) => chunk.type === "data-plan")).toEqual([
      { type: "data-plan", data: { planId: plan.id } },
    ]);
    expect(JSON.stringify(model.doStreamCalls[0].prompt)).toContain("Susun liburan ke Jogja");
    expect(JSON.stringify(model.doStreamCalls[0].prompt)).toContain(plan.id);
    expect(plans[0].events.at(-1)).toMatchObject({ actor: "AGENT", message: "Isi rencana diubah" });
    expect(chats[0].messages).toHaveLength(4);
  });

  it("mengirim data-plan dan menyimpan langkah saat create_repairs berhasil", async () => {
    const plan = await createPlan(USER, manualPlan);
    const rawPlan = plans[0];
    rawPlan.status = "DISRUPTED";
    const outbound = rawPlan.items.find((item) => item.transportId === "trn-kn72-20270205")!;
    outbound.status = "DISRUPTED";
    const disruption: DisruptionRow = {
      id: randomUUID(),
      planItemId: outbound.id,
      type: "CANCELED",
      delayMinutes: null,
      reason: "Banjir di jalur Jakarta",
      status: "OPEN",
      options: [],
    };
    outbound.disruptions.push(disruption);
    disruptions.push(disruption);

    const model = mockModel(
      { calls: [{ tool: "create_repairs", input: { planId: plan.id, avoidModes: ["BUS"] } }] },
      { text: ["Pilihan perbaikan sudah siap."] },
    );
    createGemini.mockReturnValue(model);

    const response = await call({ chatId: CHAT_ID, planId: plan.id, message: "Jangan naik bus" });

    expect(response.status).toBe(200);
    const chunks = parseSse(await response.text());
    expect(JSON.stringify(model.doStreamCalls[0].prompt)).toContain(plan.id);
    expect(chunks.filter((chunk) => chunk.type === "data-plan")).toEqual([
      { type: "data-plan", data: { planId: plan.id } },
    ]);
    expect(repairOptions.length).toBeGreaterThanOrEqual(1);
    expect(chats[0]).toMatchObject({ id: CHAT_ID, planId: plan.id });
    const assistant = chats[0].messages[1] as { parts: { type: string }[] };
    expect(assistant.parts.map((part) => part.type)).toEqual(
      expect.arrayContaining(["tool-create_repairs", "data-plan", "text"]),
    );
  });

  it("mengirim pesan kuota habis tanpa mengubah rencana saat Gemini menjawab 429", async () => {
    const logError = vi.spyOn(console, "error").mockImplementation(() => {});
    const plan = await createPlan(USER, manualPlan);
    const snapshot = JSON.stringify(plans[0]);
    createGemini.mockReturnValue(
      new MockLanguageModelV4({
        doStream: async () => {
          throw new APICallError({
            message: "RESOURCE_EXHAUSTED",
            url: "https://generativelanguage.googleapis.com",
            requestBodyValues: {},
            statusCode: 429,
            isRetryable: false,
          });
        },
      }),
    );

    const response = await call({ chatId: CHAT_ID, planId: plan.id, message: "Ubah jadwal" });

    expect(response.status).toBe(200);
    const chunks = parseSse(await response.text());
    expect(chunks).toContainEqual({
      type: "error",
      errorText: "Kuota agen sedang habis. Coba lagi nanti, atau cari sendiri lewat halaman Cari dan Pesan.",
    });
    expect(JSON.stringify(plans[0])).toBe(snapshot);
    expect(chats).toEqual([]);
    logError.mockRestore();
  });

  it("mengirim pesan gagal yang aman tanpa mengubah rencana saat Gemini gagal", async () => {
    const logError = vi.spyOn(console, "error").mockImplementation(() => {});
    const plan = await createPlan(USER, manualPlan);
    const snapshot = JSON.stringify(plans[0]);
    createGemini.mockReturnValue(
      new MockLanguageModelV4({
        doStream: async () => {
          throw new Error("internal upstream crash");
        },
      }),
    );

    const response = await call({ chatId: CHAT_ID, planId: plan.id, message: "Ubah jadwal" });

    expect(response.status).toBe(200);
    const chunks = parseSse(await response.text());
    expect(chunks).toContainEqual({
      type: "error",
      errorText: "Agen sedang bermasalah. Coba lagi, atau cari sendiri lewat halaman Cari dan Pesan.",
    });
    expect(JSON.stringify(chunks)).not.toContain("internal upstream crash");
    expect(JSON.stringify(plans[0])).toBe(snapshot);
    expect(chats).toEqual([]);
    logError.mockRestore();
  });

  it("menjawab 404 tanpa memanggil model kalau chatId milik akun lain", async () => {
    chats.push({ id: CHAT_ID, userId: OTHER_USER, planId: null, messages: [], updatedAt: new Date() });

    const response = await call({ chatId: CHAT_ID, planId: null, message: "Halo" });

    expect(response.status).toBe(404);
    expect(await response.json()).toMatchObject({ status: "error", data: { code: "NOT_FOUND" } });
    expect(createGemini).not.toHaveBeenCalled();
  });

  it.each(["bukan-uuid", UNKNOWN_PLAN])("menjawab 404 tanpa memanggil model untuk planId %s", async (planId) => {
    const response = await call({ chatId: CHAT_ID, planId, message: "Halo" });

    expect(response.status).toBe(404);
    expect(await response.json()).toMatchObject({ status: "error", data: { code: "NOT_FOUND" } });
    expect(createGemini).not.toHaveBeenCalled();
  });

  it("menjawab 404 tanpa memanggil model kalau planId milik akun lain", async () => {
    const otherPlan = await createPlan(OTHER_USER, manualPlan);

    const response = await call({ chatId: CHAT_ID, planId: otherPlan.id, message: "Halo" });

    expect(response.status).toBe(404);
    expect(await response.json()).toMatchObject({ status: "error", data: { code: "NOT_FOUND" } });
    expect(createGemini).not.toHaveBeenCalled();
  });

  it.each([
    { chatId: "bukan-uuid", planId: null, message: "Halo" },
    { chatId: CHAT_ID, planId: null, message: "   " },
  ])("menjawab 400 untuk isi request tidak valid", async (body) => {
    const response = await call(body);

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ status: "error", data: { code: "VALIDATION_ERROR" } });
    expect(createGemini).not.toHaveBeenCalled();
  });

  it("menjawab 400 untuk JSON rusak", async () => {
    const response = await POST(new Request("http://localhost/api/chat", { method: "POST", body: "{rusak" }));

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ status: "error", data: { code: "VALIDATION_ERROR" } });
    expect(createGemini).not.toHaveBeenCalled();
  });

  it("menolak pesan berisi PIN tanpa memanggil model atau menyimpan ke chats", async () => {
    const response = await call({
      chatId: CHAT_ID,
      planId: null,
      message: "Ini PIN aku 123456, tolong langsung bayar sekarang ya.",
    });

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/event-stream");
    expect(response.headers.get("x-vercel-ai-ui-message-stream")).toBe("v1");

    const raw = await response.text();
    const chunks = parseSse(raw);
    const text = chunks
      .filter((chunk) => chunk.type === "text-delta")
      .map((chunk) => String((chunk as { delta?: unknown }).delta ?? ""))
      .join("");

    expect(text).toMatch(/halaman Konfirmasi/i);
    expect(raw).not.toContain("123456");
    expect(createGemini).not.toHaveBeenCalled();
    expect(chats).toEqual([]);
  });

  it("menolak pesan PIN pada percakapan yang sudah punya riwayat tanpa menambah pesan", async () => {
    chats.push({
      id: CHAT_ID,
      userId: USER,
      planId: null,
      messages: [
        { id: "m1", role: "user", parts: [{ type: "text", text: "Susun liburan ke Jogja" }] },
        { id: "m2", role: "assistant", parts: [{ type: "text", text: "Bundle sudah siap." }] },
      ],
      updatedAt: new Date(),
    });

    const response = await call({ chatId: CHAT_ID, planId: null, message: "123456" });

    expect(response.status).toBe(200);
    const raw = await response.text();
    expect(raw).not.toContain("123456");
    expect(createGemini).not.toHaveBeenCalled();
    expect(chats[0].messages).toHaveLength(2);
    expect(JSON.stringify(chats)).not.toContain("123456");
  });

  it("menjawab 401 tanpa sesi", async () => {
    getSession.mockResolvedValue(null);

    const response = await call({ chatId: CHAT_ID, planId: null, message: "Halo" });

    expect(response.status).toBe(401);
    expect(await response.json()).toMatchObject({ status: "error", data: { code: "UNAUTHORIZED" } });
    expect(createGemini).not.toHaveBeenCalled();
  });

  it("mempertahankan pesan giliran lain yang selesai lebih dulu pada chatId yang sama", async () => {
    chats.push({
      id: CHAT_ID,
      userId: USER,
      planId: null,
      messages: [{ id: "m0", role: "user", parts: [{ type: "text", text: "Awal" }] }],
      updatedAt: new Date(),
    });
    createGemini.mockReturnValue(
      new MockLanguageModelV4({
        doStream: async () => {
          // Simulasikan tab lain menyelesaikan giliran saat stream ini masih berjalan
          chats[0].messages.push(
            { id: "m-other-u", role: "user", parts: [{ type: "text", text: "Dari tab lain" }] },
            { id: "m-other-a", role: "assistant", parts: [{ type: "text", text: "Balasan tab lain" }] },
          );
          return mockModel({ text: ["Balasan tab ini."] }).doStream({} as never);
        },
      }),
    );

    const response = await call({ chatId: CHAT_ID, planId: null, message: "Dari tab ini" });
    expect(response.status).toBe(200);
    await response.text();

    const texts = JSON.stringify(chats[0].messages);
    expect(texts).toContain("Dari tab lain");
    expect(texts).toContain("Balasan tab lain");
    expect(texts).toContain("Dari tab ini");
    expect(texts).toContain("Balasan tab ini.");
    expect(chats[0].messages).toHaveLength(5);
  });
});
