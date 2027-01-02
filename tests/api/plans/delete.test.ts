// Uji kontrak endpoint DELETE /api/plans/:planId (Docs/API.md, endpoint 21).
import { apiErrorSchema, apiSuccessSchema, planRefSchema } from "@buywaee/contracts";
import { createPlan } from "@buywaee/core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DELETE } from "@/app/api/plans/[planId]/route";
import { plans } from "../../helpers/plan-db";
import { manualPlan, OTHER_USER, USER } from "../../helpers/rina";

const getSession = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth", () => ({ auth: { api: { getSession } } }));
vi.mock("@buywaee/db", async () => ({ db: (await import("../../helpers/plan-db")).planDb }));

const call = (planId: string) =>
  DELETE(new Request(`http://localhost/api/plans/${planId}`, { method: "DELETE" }), {
    params: Promise.resolve({ planId }),
  });
const errorOf = async (response: Response) => [
  response.status,
  apiErrorSchema.parse(await response.json()).data.code,
];

beforeEach(() => {
  plans.length = 0;
  getSession.mockReset().mockResolvedValue({ user: { id: USER } });
});

describe("DELETE /api/plans/:planId", () => {
  it("menjawab ID draf yang dihapus", async () => {
    const { id } = await createPlan(USER, manualPlan);

    const response = await call(id);

    expect(response.status).toBe(200);
    expect(apiSuccessSchema(planRefSchema).parse(await response.json()).data).toEqual({ planId: id });
    expect(plans).toHaveLength(0);
  });

  it("menjawab 404 untuk rencana milik akun lain", async () => {
    const { id } = await createPlan(OTHER_USER, manualPlan);

    expect(await errorOf(await call(id))).toEqual([404, "NOT_FOUND"]);
  });

  it("menjawab 401 tanpa sesi", async () => {
    getSession.mockResolvedValue(null);

    expect(await errorOf(await call("p1"))).toEqual([401, "UNAUTHORIZED"]);
  });
});
