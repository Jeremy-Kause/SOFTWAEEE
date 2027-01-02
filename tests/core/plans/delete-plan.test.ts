import { createPlan, deletePlan } from "@buywaee/core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { plans } from "../../helpers/plan-db";
import { manualPlan, OTHER_USER, UNKNOWN_PLAN, USER } from "../../helpers/rina";

vi.mock("@buywaee/db", async () => ({ db: (await import("../../helpers/plan-db")).planDb }));

let planId: string;
beforeEach(async () => {
  vi.stubEnv("DEMO_NOW", "2027-01-10T09:00:00+07:00");
  plans.length = 0;
  planId = (await createPlan(USER, manualPlan)).id; // 5–7 Februari
});
afterEach(() => vi.unstubAllEnvs());

describe("deletePlan", () => {
  it("menghapus draf itu saja", async () => {
    const other = await createPlan(USER, manualPlan);

    expect(await deletePlan(USER, planId)).toEqual({ planId });
    expect(plans.map(({ id }) => id)).toEqual([other.id]);
  });

  it.each(["ACTIVE", "DISRUPTED"])("menolak rencana %s yang belum selesai, supaya tiketnya tidak hilang", async (status) => {
    plans[0].status = status;

    await expect(deletePlan(USER, planId)).rejects.toMatchObject({ code: "INVALID_STATUS" });
    expect(plans).toHaveLength(1);
  });

  it("menghapus rencana yang dibayar setelah perjalanannya selesai", async () => {
    plans[0].status = "ACTIVE";
    vi.stubEnv("DEMO_NOW", "2027-02-07T23:00:00+07:00");
    await expect(deletePlan(USER, planId)).rejects.toMatchObject({ code: "INVALID_STATUS" }); // masih hari pulang

    vi.stubEnv("DEMO_NOW", "2027-02-08T00:30:00+07:00");
    await deletePlan(USER, planId);

    expect(plans).toHaveLength(0);
  });

  it("tidak menghapus rencana akun lain atau yang tidak ada", async () => {
    await expect(deletePlan(OTHER_USER, planId)).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(deletePlan(USER, UNKNOWN_PLAN)).rejects.toMatchObject({ code: "NOT_FOUND" });
    expect(plans).toHaveLength(1);
  });
});
