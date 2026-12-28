import { createPlan, getPlan, updatePlan } from "@buywaee/core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { planDb, plans } from "../../helpers/plan-db";
import { attraction, hotel, inbound, manualPlan, OTHER_USER, outbound, USER } from "../../helpers/rina";

vi.mock("@buywaee/db", async () => ({ db: (await import("../../helpers/plan-db")).planDb }));

const laterInbound = { ...inbound, refId: "trn-kn79-20270207" };
const items = [outbound, hotel, attraction, laterInbound];

let planId: string;
beforeEach(async () => {
  plans.length = 0;
  planId = (await createPlan(USER, manualPlan)).id;
});

describe("updatePlan", () => {
  it("mengganti seluruh daftar pesanan dan menghitung ulang total", async () => {
    const plan = await updatePlan(USER, planId, { items });

    expect(plan.items.map((item) => item.refId)).toEqual(items.map((item) => item.refId));
    expect(plan.total).toBe(5_540_000);
    expect(plan.items[3].dependsOnItemId).toBe(plan.items[0].id);
    expect(await getPlan(USER, planId)).toEqual(plan);
  });

  it("mencatat siapa yang mengubah", async () => {
    await updatePlan(USER, planId, { items });
    const plan = await updatePlan(USER, planId, { items: [outbound] }, "AGENT");

    expect(plan.history.map(({ actor, message }) => [actor, message])).toEqual([
      ["USER", "Rencana dibuat"],
      ["USER", "Isi rencana diubah"],
      ["AGENT", "Isi rencana diubah"],
    ]);
  });

  it.each(["ACTIVE", "DISRUPTED"])("menolak rencana berstatus %s tanpa mengubahnya", async (status) => {
    plans[0].status = status;
    const before = await getPlan(USER, planId);

    await expect(updatePlan(USER, planId, { items })).rejects.toMatchObject({ code: "INVALID_STATUS" });
    expect(await getPlan(USER, planId)).toEqual(before);
  });

  it("menolak kalau rencana dibayar di tengah perubahan", async () => {
    planDb.$transaction.mockImplementationOnce(async (run) => {
      plans[0].status = "ACTIVE";
      return run(planDb);
    });

    await expect(updatePlan(USER, planId, { items })).rejects.toMatchObject({ code: "INVALID_STATUS" });
    expect(plans[0].items.at(-1)).toMatchObject({ transportId: inbound.refId });
  });

  it("menolak jadwal bentrok dan mempertahankan pesanan lama", async () => {
    const clash = [outbound, { ...attraction, date: "2027-02-05" }];

    await expect(updatePlan(USER, planId, { items: clash })).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
    expect((await getPlan(USER, planId)).items).toHaveLength(4);
  });

  it("menjawab NOT_FOUND untuk rencana milik akun lain", async () => {
    await expect(updatePlan(OTHER_USER, planId, { items })).rejects.toMatchObject({ code: "NOT_FOUND" });
  });
});
