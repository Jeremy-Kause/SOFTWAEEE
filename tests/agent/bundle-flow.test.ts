import { streamAgent } from "@buywaee/agent";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { plans, resetDb } from "../helpers/plan-db";
import { USER } from "../helpers/rina";
import { mockModel } from "./helpers/mock-model";
import { readAll } from "./helpers/run-agent";

vi.mock("@buywaee/db", async () => ({ db: (await import("../helpers/plan-db")).planDb }));

const rinaBundleInput = {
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

const runWithCore = async (model: ReturnType<typeof mockModel>, message: string) => {
  const chunks = await readAll(streamAgent({ model, userId: USER, messages: [{ role: "user", content: message }] }));
  const outputs = chunks.flatMap((chunk) => (chunk.type === "tool-output-available" ? [chunk.output] : []));
  return { chunks, outputs, types: chunks.map((chunk) => chunk.type) };
};

beforeEach(() => resetDb());

describe("alur susun dan ubah bundle lewat streamAgent", () => {
  it("tidak menyimpan bundle ketika usia anak belum disebut", async () => {
    const model = mockModel({ text: ["Usia kedua anaknya berapa tahun ya?"] });

    const { types } = await runWithCore(
      model,
      "Aku mau liburan ke Jogja bareng suami dan 2 anak dari Jakarta naik kereta, 5–7 Februari. Budget 6 juta.",
    );

    expect(plans).toEqual([]);
    expect(types).not.toContain("data-plan");
  });

  it("menyimpan 1 bundle DRAFT untuk permintaan Rina dan berhenti menunggu persetujuan", async () => {
    const model = mockModel(
      { calls: [{ tool: "list_cities", input: {} }] },
      { calls: [{ tool: "create_bundle", input: rinaBundleInput }] },
      { text: ["Bundle siap dengan total Rp4.700.000. Silakan lanjut ke halaman Konfirmasi untuk menyetujui."] },
    );

    const { chunks, outputs } = await runWithCore(
      model,
      "Aku mau liburan ke Jogja bareng suami dan 2 anak umur 8 dan 5 tahun dari Jakarta naik kereta, 5–7 Februari. Budget 6 juta, dekat Malioboro.",
    );

    expect(plans).toHaveLength(1);
    const saved = plans[0];
    expect(saved).toMatchObject({ userId: USER, status: "DRAFT", passengers: [] });
    expect(outputs[1]).toMatchObject({ id: saved.id, status: "DRAFT", total: 4_700_000 });
    expect(chunks.filter((chunk) => chunk.type === "data-plan")).toEqual([
      { type: "data-plan", data: { planId: saved.id } },
    ]);
  });

  it("mengubah hanya bagian yang diminta lewat update_plan tanpa menyentuh pesanan lain", async () => {
    const initialModel = mockModel(
      {
        calls: [
          {
            tool: "create_bundle",
            input: { ...rinaBundleInput, modes: undefined },
          },
        ],
      },
      { text: ["Bundle termurah siap."] },
    );
    await runWithCore(initialModel, "Liburan ke Jogja 5-7 Februari berempat, anak 8 dan 5 tahun, budget 6 juta.");
    const saved = plans[0];
    const beforeInbound = saved.items.find((item) => item.transportId === "trn-sl73-20270207");
    expect(beforeInbound).toBeDefined();

    const updateModel = mockModel(
      { calls: [{ tool: "get_plan", input: { planId: saved.id } }] },
      {
        calls: [
          {
            tool: "search_transports",
            input: { from: "yogyakarta", to: "jakarta", date: "2027-02-07", people: 4 },
          },
        ],
      },
      {
        calls: [
          {
            tool: "update_plan",
            input: {
              planId: saved.id,
              items: [
                { type: "TRANSPORT", refId: "trn-sl72-20270205" },
                { type: "HOTEL", refId: "room-griya-family", checkIn: "2027-02-05", checkOut: "2027-02-07" },
                { type: "ATTRACTION", refId: "atr-taman-sari", date: "2027-02-06" },
                { type: "TRANSPORT", refId: "trn-kn73-20270207" },
              ],
            },
          },
        ],
      },
      { text: ["Transportasi pulang sudah diganti ke KN 73 jam 16.00."] },
    );

    const { chunks, outputs } = await runWithCore(updateModel, "Pulangnya sore saja pakai kereta.");

    const refIds = saved.items.map((item) => item.transportId ?? item.roomId ?? item.attractionId);
    expect(refIds).toEqual(["trn-sl72-20270205", "room-griya-family", "atr-taman-sari", "trn-kn73-20270207"]);
    expect(outputs[2]).toMatchObject({ id: saved.id, status: "DRAFT", total: 4_500_000 });
    expect(saved.events.at(-1)).toMatchObject({ actor: "AGENT", message: "Isi rencana diubah" });
    expect(chunks.filter((chunk) => chunk.type === "data-plan")).toEqual([
      { type: "data-plan", data: { planId: saved.id } },
    ]);
  });

  it("mengembalikan minimal 2 saran dari core saat BUDGET_NOT_MET tanpa menyimpan rencana", async () => {
    const model = mockModel(
      { calls: [{ tool: "create_bundle", input: { ...rinaBundleInput, budget: 3_000_000 } }] },
      { text: ["Budget belum cukup. Termurah Rp4.700.000."] },
    );

    const { outputs, types } = await runWithCore(model, "Budget 3 juta.");

    const result = outputs[0] as { error: { code: string; cheapestTotal: number; suggestions: string[] } };
    expect(result.error.code).toBe("BUDGET_NOT_MET");
    expect(result.error.cheapestTotal).toBe(4_700_000);
    expect(result.error.suggestions.length).toBeGreaterThanOrEqual(2);
    expect(plans).toEqual([]);
    expect(types).not.toContain("data-plan");
    expect(JSON.stringify(model.doStreamCalls[1].prompt)).toContain(result.error.suggestions[0]);
  });
});
