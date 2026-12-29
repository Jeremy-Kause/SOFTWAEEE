import { apiErrorSchema, apiSuccessSchema, planSchema } from "@buywaee/contracts";
import { createPlan } from "@buywaee/core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PUT } from "@/app/api/plans/[planId]/route";
import { plans } from "../../helpers/plan-db";
import { attraction, hotel, manualPlan, OTHER_USER, outbound, USER } from "../../helpers/rina";

const getSession = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth", () => ({ auth: { api: { getSession } } }));
vi.mock("@buywaee/db", async () => ({ db: (await import("../../helpers/plan-db")).planDb }));

const items = [outbound, hotel];
const call = (planId: string, body: unknown = { items }) =>
  PUT(new Request(`http://localhost/api/plans/${planId}`, { method: "PUT", body: JSON.stringify(body) }), {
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

describe("PUT /api/plans/:planId", () => {
  it("menjawab rencana terbaru dengan daftar pesanan yang diganti", async () => {
    const { id } = await createPlan(USER, manualPlan);

    const response = await call(id);

    expect(response.status).toBe(200);
    const { data } = apiSuccessSchema(planSchema).parse(await response.json());
    expect(data).toMatchObject({ id, total: 2_900_000, items: [{ refId: outbound.refId }, { refId: hotel.refId }] });
    expect(data.history.at(-1)).toMatchObject({ actor: "USER" });
  });

  it("menjawab 409 kalau rencana sudah dibayar", async () => {
    const { id } = await createPlan(USER, manualPlan);
    plans[0].status = "ACTIVE";

    expect(await errorOf(await call(id))).toEqual([409, "INVALID_STATUS"]);
  });

  it("menjawab 404 untuk rencana milik akun lain", async () => {
    const { id } = await createPlan(OTHER_USER, manualPlan);

    expect(await errorOf(await call(id))).toEqual([404, "NOT_FOUND"]);
  });

  it("menjawab 400 kalau jadwalnya bentrok", async () => {
    const { id } = await createPlan(USER, manualPlan);

    const response = await call(id, { items: [outbound, { ...attraction, date: "2027-02-05" }] });

    expect(await errorOf(response)).toEqual([400, "VALIDATION_ERROR"]);
  });

  it("menjawab 401 tanpa sesi", async () => {
    getSession.mockResolvedValue(null);

    expect(await errorOf(await call("p1"))).toEqual([401, "UNAUTHORIZED"]);
  });
});
