import { planSchema } from "@buywaee/contracts";
import { createPlan, getPlan } from "@buywaee/core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { planDb, plans } from "../../helpers/plan-db";
import { manualPlan, OTHER_USER, UNKNOWN_PLAN, USER } from "../../helpers/rina";

vi.mock("@buywaee/db", async () => ({ db: (await import("../../helpers/plan-db")).planDb }));

let planId: string;
beforeEach(async () => {
  plans.length = 0;
  planId = (await createPlan(USER, manualPlan)).id;
});

describe("getPlan", () => {
  it("membaca rencana yang sama dengan yang disimpan", async () => {
    const plan = await getPlan(USER, planId);

    expect(planSchema.parse(plan)).toEqual(plan);
    expect(plan).toMatchObject({ id: planId, total: 4_700_000, disruption: null, repairOptions: [] });
  });

  it("tidak menghitung pesanan lama, tetapi tetap menampilkannya", async () => {
    plans[0].items[0].status = "REPLACED";

    const plan = await getPlan(USER, planId);

    expect(plan.items).toHaveLength(4);
    expect(plan.total).toBe(3_300_000);
  });

  it("menampilkan gangguan yang masih terbuka beserta pilihan perbaikannya", async () => {
    const [source] = plans[0].items;
    const option = {
      id: "o1",
      label: "CHEAPEST",
      isRecommended: true,
      reason: "Biayanya tidak bertambah.",
      notes: [],
      priceDiff: -200_000,
      expiresAt: new Date("2027-02-05T06:45:00+07:00"),
      changes: [],
    };
    plans[0].status = "DISRUPTED";
    source.disruptions = [
      { id: "d1", type: "CANCELED", delayMinutes: null, reason: "Banjir di jalur Jakarta", options: [option] },
    ];

    const plan = await getPlan(USER, planId);

    expect(planSchema.parse(plan)).toEqual(plan);
    expect(plan.disruption).toEqual({
      id: "d1",
      itemId: source.id,
      type: "CANCELED",
      delayMinutes: null,
      reason: "Banjir di jalur Jakarta",
    });
    expect(plan.repairOptions).toMatchObject([{ id: "o1", priceDiff: -200_000, newTotal: 4_500_000 }]);
  });

  it.each([
    ["milik akun lain", OTHER_USER, () => planId],
    ["tidak ada", USER, () => UNKNOWN_PLAN],
  ])("menjawab NOT_FOUND untuk rencana yang %s", async (_case, userId, id) => {
    await expect(getPlan(userId, id())).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("menjawab NOT_FOUND untuk ID yang bukan UUID, tanpa bertanya ke database", async () => {
    planDb.plan.findFirst.mockClear();

    await expect(getPlan(USER, "p1")).rejects.toMatchObject({ code: "NOT_FOUND" });
    expect(planDb.plan.findFirst).not.toHaveBeenCalled();
  });
});
