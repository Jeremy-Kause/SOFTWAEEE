// Uji kontrak endpoint POST /api/plans/:planId/repairs/reject (Docs/API.md, endpoint 15).
import { apiErrorSchema, apiSuccessSchema, planSchema } from "@buywaee/contracts";
import { createPlan, createRepairs, disruptPlan, payPlan } from "@buywaee/core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/plans/[planId]/repairs/reject/route";
import { resetDb } from "../../helpers/plan-db";
import { manualPlan, OTHER_USER, payment, UNKNOWN_PLAN, USER } from "../../helpers/rina";

const getSession = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth", () => ({ auth: { api: { getSession } } }));
vi.mock("@buywaee/db", async () => ({ db: (await import("../../helpers/plan-db")).planDb }));

const call = (planId: string) =>
  POST(new Request(`http://localhost/api/plans/${planId}/repairs/reject`, { method: "POST" }), {
    params: Promise.resolve({ planId }),
  });
const errorOf = async (response: Response) => [response.status, apiErrorSchema.parse(await response.json()).data];

let planId: string;

beforeEach(async () => {
  resetDb();
  vi.useFakeTimers({ now: new Date("2026-12-30T10:00:00+07:00") });
  vi.stubEnv("DEMO_NOW", "2027-02-05T06:00:00+07:00");
  getSession.mockReset().mockResolvedValue({ user: { id: USER } });

  const active = await payPlan(USER, (await createPlan(USER, manualPlan)).id, payment);
  const outbound = active.items.find((item) => item.type === "TRANSPORT" && !item.dependsOnItemId)!;
  planId = (await disruptPlan(USER, { itemId: outbound.id, type: "CANCELED" })).id;
  await createRepairs(USER, planId);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe("POST /api/plans/:planId/repairs/reject", () => {
  it("menjawab 200 dengan rencana tetap DISRUPTED dan repairOptions kosong", async () => {
    const response = await call(planId);

    expect(response.status).toBe(200);
    const { data } = apiSuccessSchema(planSchema).parse(await response.json());
    expect(data).toMatchObject({ id: planId, status: "DISRUPTED", repairOptions: [] });
  });

  it("menjawab 409 INVALID_STATUS kalau rencana tidak sedang terganggu", async () => {
    const active = await payPlan(USER, (await createPlan(USER, manualPlan)).id, payment);

    expect(await errorOf(await call(active.id))).toEqual([409, { code: "INVALID_STATUS" }]);
  });

  it("menjawab 404 untuk rencana milik akun lain atau tidak dikenal", async () => {
    expect((await errorOf(await call(UNKNOWN_PLAN)))[0]).toBe(404);

    getSession.mockResolvedValue({ user: { id: OTHER_USER } });
    expect(await errorOf(await call(planId))).toEqual([404, { code: "NOT_FOUND" }]);
  });

  it("menjawab 401 tanpa sesi", async () => {
    getSession.mockResolvedValue(null);

    expect(await errorOf(await call(planId))).toEqual([401, { code: "UNAUTHORIZED" }]);
  });
});
