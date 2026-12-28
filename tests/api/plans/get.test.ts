import { apiErrorSchema, apiSuccessSchema, planSchema } from "@buywaee/contracts";
import { createPlan } from "@buywaee/core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/plans/[planId]/route";
import { plans } from "../../helpers/plan-db";
import { manualPlan, OTHER_USER, USER } from "../../helpers/rina";

const getSession = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth", () => ({ auth: { api: { getSession } } }));
vi.mock("@buywaee/db", async () => ({ db: (await import("../../helpers/plan-db")).planDb }));

const call = (planId: string) =>
  GET(new Request(`http://localhost/api/plans/${planId}`), { params: Promise.resolve({ planId }) });

beforeEach(() => {
  plans.length = 0;
  getSession.mockReset().mockResolvedValue({ user: { id: USER } });
});

describe("GET /api/plans/:planId", () => {
  it("menjawab isi rencana sesuai kontrak", async () => {
    const plan = await createPlan(USER, manualPlan);

    const response = await call(plan.id);

    expect(response.status).toBe(200);
    expect(apiSuccessSchema(planSchema).parse(await response.json()).data).toEqual(plan);
  });

  it("menjawab 404 untuk rencana milik akun lain", async () => {
    const { id } = await createPlan(OTHER_USER, manualPlan);

    const response = await call(id);

    expect(response.status).toBe(404);
    expect(apiErrorSchema.parse(await response.json()).data.code).toBe("NOT_FOUND");
  });

  it("menjawab 401 tanpa sesi", async () => {
    getSession.mockResolvedValue(null);

    const response = await call("p1");

    expect(response.status).toBe(401);
    expect(apiErrorSchema.parse(await response.json()).data.code).toBe("UNAUTHORIZED");
  });
});
