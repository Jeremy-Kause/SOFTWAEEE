import { createTools } from "@buywaee/agent";
import { toolInputSchemas } from "@buywaee/contracts";
import { AppError } from "@buywaee/core";
import { describe, expect, it, vi } from "vitest";
import { mockModel } from "./helpers/mock-model";
import { mockPlans, runAgent } from "./helpers/run-agent";

vi.mock("@buywaee/db", () => ({ db: {} }));

const trip = {
  from: "jakarta",
  to: "yogyakarta",
  startDate: "2027-02-05",
  endDate: "2027-02-07",
  adults: 2,
  childAges: [8, 5],
  budget: 6_000_000,
};

describe("createTools", () => {
  it("memuat tepat 8 tool kontrak, tanpa bayar, setujui, tolak, atau refund", () => {
    const names = Object.keys(createTools("u1", mockPlans()));

    expect(names).toEqual(Object.keys(toolInputSchemas));
    expect(names).toHaveLength(8);
    expect(names.filter((name) => /pay|approve|reject|refund/.test(name))).toEqual([]);
  });
});

describe("tool rencana", () => {
  it("memakai userId dari server dan membuang userId dari model", async () => {
    const plans = mockPlans();
    const model = mockModel(
      { calls: [{ tool: "create_bundle", input: { ...trip, userId: "orang-lain" } }] },
      { calls: [{ tool: "get_plan", input: { planId: "p1", userId: "orang-lain" } }] },
      { text: ["Selesai"] },
    );

    await runAgent(model, plans);

    expect(plans.createBundle).toHaveBeenCalledWith("u1", trip);
    expect(plans.getPlan).toHaveBeenCalledWith("u1", "p1");
  });

  it("memisahkan planId dari isi perubahan dan permintaan perbaikan", async () => {
    const plans = mockPlans();
    const items = [{ type: "TRANSPORT" as const, refId: "trn-kn72-20270205" }];
    const model = mockModel(
      { calls: [{ tool: "update_plan", input: { planId: "p1", items } }] },
      { calls: [{ tool: "create_repairs", input: { planId: "p1", avoidModes: ["BUS"] } }] },
      { text: ["Selesai"] },
    );

    await runAgent(model, plans);

    expect(plans.updatePlan).toHaveBeenCalledWith("u1", "p1", { items });
    expect(plans.createRepairs).toHaveBeenCalledWith("u1", "p1", { avoidModes: ["BUS"] });
  });

  it("tidak mengirim nama penumpang dan riwayat ke model", async () => {
    const model = mockModel({ calls: [{ tool: "get_plan", input: { planId: "p1" } }] }, { text: ["Selesai"] });

    const { outputs } = await runAgent(model);

    expect(outputs).toMatchObject([{ id: "p1", total: 4_700_000 }]);
    expect(JSON.stringify(model.doStreamCalls[1].prompt)).toContain("4700000");
    expect(JSON.stringify(model.doStreamCalls[1].prompt)).not.toMatch(/Rina Wulandari|history/);
  });
});

describe("error tool", () => {
  it("sampai ke model sebagai data, lengkap dengan saran dari core", async () => {
    const plans = mockPlans();
    const details = { cheapestTotal: 4_300_000, suggestions: ["Kurangi 1 malam menginap"] };
    plans.createBundle.mockRejectedValueOnce(new AppError("BUDGET_NOT_MET", "Budget belum cukup", details));
    const model = mockModel({ calls: [{ tool: "create_bundle", input: trip }] }, { text: ["Budgetnya kurang."] });

    const { outputs } = await runAgent(model, plans);

    expect(outputs).toEqual([{ error: { code: "BUDGET_NOT_MET", message: "Budget belum cukup", ...details } }]);
    expect(JSON.stringify(model.doStreamCalls[1].prompt)).toContain("Kurangi 1 malam menginap");
  });

  it("menyembunyikan isi error yang tidak dikenal dari model dan browser", async () => {
    const logError = vi.spyOn(console, "error").mockImplementation(() => {});
    const plans = mockPlans();
    plans.getPlan.mockRejectedValueOnce(new Error("rahasia"));
    const model = mockModel({ calls: [{ tool: "get_plan", input: { planId: "p1" } }] }, { text: ["Maaf"] });

    const { chunks, outputs } = await runAgent(model, plans);

    expect(outputs).toEqual([{ error: { code: "INTERNAL_ERROR", message: "Terjadi kesalahan di server" } }]);
    expect(JSON.stringify([chunks, model.doStreamCalls[1].prompt])).not.toContain("rahasia");
    expect(logError).toHaveBeenCalledOnce();
    logError.mockRestore();
  });
});
