// Uji kontrak endpoint POST /api/demo/reset (Docs/API.md, endpoint 20).
import { apiErrorSchema, apiSuccessSchema, planRefSchema } from "@buywaee/contracts";
import { createPlan, payPlan } from "@buywaee/core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/demo/reset/route";
import { plans, profiles, resetDb } from "../../helpers/plan-db";
import { manualPlan, OTHER_USER, payment, USER } from "../../helpers/rina";

const getSession = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth", () => ({ auth: { api: { getSession } } }));
vi.mock("@buywaee/db", async () => ({ db: (await import("../../helpers/plan-db")).planDb }));

const call = () => POST(new Request("http://localhost/api/demo/reset", { method: "POST" }));

beforeEach(() => {
  resetDb();
  getSession.mockReset().mockResolvedValue({ user: { id: USER } });
});

describe("POST /api/demo/reset", () => {
  it("menjawab 200 dengan planId rencana contoh baru tanpa menyentuh akun lain", async () => {
    const otherPlan = await payPlan(OTHER_USER, (await createPlan(OTHER_USER, manualPlan)).id, payment);
    const otherBalance = profiles.find((row) => row.id === OTHER_USER)!.balance;

    const response = await call();

    expect(response.status).toBe(200);
    const { data } = apiSuccessSchema(planRefSchema).parse(await response.json());
    expect(plans.filter((row) => row.userId === USER)).toMatchObject([{ id: data.planId, status: "ACTIVE" }]);
    expect(plans.some((row) => row.id === otherPlan.id)).toBe(true);
    expect(profiles.find((row) => row.id === OTHER_USER)!.balance).toBe(otherBalance);
  });

  it("menjawab 401 tanpa sesi", async () => {
    getSession.mockResolvedValue(null);

    const response = await call();

    expect(response.status).toBe(401);
    expect(apiErrorSchema.parse(await response.json()).data.code).toBe("UNAUTHORIZED");
  });
});
