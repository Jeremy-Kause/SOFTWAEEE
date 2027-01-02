import { planSummariesSchema } from "@buywaee/contracts";
import { createPlan, listPlans } from "@buywaee/core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { plans } from "../../helpers/plan-db";
import { manualPlan, OTHER_USER, USER } from "../../helpers/rina";

vi.mock("@buywaee/db", async () => ({ db: (await import("../../helpers/plan-db")).planDb }));

beforeEach(() => {
  vi.stubEnv("DEMO_NOW", "2027-01-10T09:00:00+07:00");
  plans.length = 0;
});
afterEach(() => vi.unstubAllEnvs());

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
        isFinished: false,
      },
    ]);
  });

  it("menandai selesai sehari setelah pulang, kecuali draf yang tidak pernah dibayar", async () => {
    await createPlan(USER, manualPlan);
    await createPlan(USER, manualPlan);
    plans[0].status = "ACTIVE";
    const finished = async () => (await listPlans(USER)).map(({ isFinished }) => isFinished);

    vi.stubEnv("DEMO_NOW", "2027-02-07T23:00:00+07:00");
    expect(await finished()).toEqual([false, false]);
    vi.stubEnv("DEMO_NOW", "2027-02-08T00:30:00+07:00");
    expect(await finished()).toEqual([true, false]);
  });

  it("tidak menghitung pesanan yang dibatalkan", async () => {
    await createPlan(USER, manualPlan);
    plans[0].items[0].status = "CANCELED";

    expect((await listPlans(USER))[0].total).toBe(3_300_000);
  });
});
