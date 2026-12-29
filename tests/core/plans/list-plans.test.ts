import { planSummariesSchema } from "@buywaee/contracts";
import { createPlan, listPlans } from "@buywaee/core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { plans } from "../../helpers/plan-db";
import { manualPlan, OTHER_USER, USER } from "../../helpers/rina";

vi.mock("@buywaee/db", async () => ({ db: (await import("../../helpers/plan-db")).planDb }));

beforeEach(() => {
  plans.length = 0;
});

describe("listPlans", () => {
  it("meringkas rencana milik pengguna saja", async () => {
    const { id } = await createPlan(USER, manualPlan);
    await createPlan(OTHER_USER, manualPlan);

    const list = await listPlans(USER);

    expect(planSummariesSchema.parse(list)).toEqual(list);
    expect(list).toEqual([
      {
        id,
        title: "Jakarta–Yogyakarta, 5–7 Februari",
        status: "DRAFT",
        startDate: "2027-02-05",
        endDate: "2027-02-07",
        total: 4_700_000,
      },
    ]);
  });

  it("tidak menghitung pesanan yang dibatalkan", async () => {
    await createPlan(USER, manualPlan);
    plans[0].items[0].status = "CANCELED";

    expect((await listPlans(USER))[0].total).toBe(3_300_000);
  });
});
