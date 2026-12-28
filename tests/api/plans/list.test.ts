import { apiErrorSchema, apiSuccessSchema, planSummariesSchema } from "@buywaee/contracts";
import { createPlan } from "@buywaee/core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/plans/route";
import { plans } from "../../helpers/plan-db";
import { manualPlan, OTHER_USER, USER } from "../../helpers/rina";

const getSession = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth", () => ({ auth: { api: { getSession } } }));
vi.mock("@buywaee/db", async () => ({ db: (await import("../../helpers/plan-db")).planDb }));

const call = () => GET(new Request("http://localhost/api/plans"));

beforeEach(() => {
  plans.length = 0;
  getSession.mockReset().mockResolvedValue({ user: { id: USER } });
});

describe("GET /api/plans", () => {
  it("menjawab ringkasan rencana milik pemilik sesi saja", async () => {
    const { id } = await createPlan(USER, manualPlan);
    await createPlan(OTHER_USER, manualPlan);

    const response = await call();

    expect(response.status).toBe(200);
    const { data } = apiSuccessSchema(planSummariesSchema).parse(await response.json());
    expect(data).toMatchObject([{ id, status: "DRAFT", total: 4_700_000 }]);
  });

  it("menjawab 401 tanpa sesi", async () => {
    getSession.mockResolvedValue(null);

    const response = await call();

    expect(response.status).toBe(401);
    expect(apiErrorSchema.parse(await response.json()).data.code).toBe("UNAUTHORIZED");
  });
});
