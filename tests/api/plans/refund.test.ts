// Uji kontrak endpoint POST /api/plans/:planId/refund (Docs/API.md, endpoint 16).
import { apiErrorSchema, apiSuccessSchema, planSchema } from "@buywaee/contracts";
import { createPlan, disruptPlan, payPlan } from "@buywaee/core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/plans/[planId]/refund/route";
import { planDb, resetDb } from "../../helpers/plan-db";
import { manualPlan, OTHER_USER, payment, PIN, UNKNOWN_PLAN, USER } from "../../helpers/rina";

const getSession = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth", () => ({ auth: { api: { getSession } } }));
vi.mock("@buywaee/db", async () => ({ db: (await import("../../helpers/plan-db")).planDb }));

const logError = vi.spyOn(console, "error").mockImplementation(() => {});
const call = (planId: string, body: unknown = { pin: PIN }) =>
  POST(new Request(`http://localhost/api/plans/${planId}/refund`, { method: "POST", body: JSON.stringify(body) }), {
    params: Promise.resolve({ planId }),
  });
const errorOf = async (response: Response) => [response.status, apiErrorSchema.parse(await response.json()).data];

let planId: string;
let outboundId: string;

beforeEach(async () => {
  resetDb();
  logError.mockClear();
  getSession.mockReset().mockResolvedValue({ user: { id: USER } });

  const active = await payPlan(USER, (await createPlan(USER, manualPlan)).id, payment);
  outboundId = active.items.find((item) => item.type === "TRANSPORT" && !item.dependsOnItemId)!.id;
  planId = (await disruptPlan(USER, { itemId: outboundId, type: "CANCELED" })).id;
});

describe("POST /api/plans/:planId/refund", () => {
  it("menjawab 200 dengan rencana ACTIVE dan pesanan terganggu berstatus CANCELED", async () => {
    const response = await call(planId);

    expect(response.status).toBe(200);
    const { data } = apiSuccessSchema(planSchema).parse(await response.json());
    expect(data).toMatchObject({ id: planId, status: "ACTIVE", disruption: null, total: 3_300_000 });
    expect(data.items.find((item) => item.id === outboundId)?.status).toBe("CANCELED");
  });

  it("menjawab 409 INVALID_STATUS saat refund dua kali atau rencana tidak terganggu", async () => {
    await call(planId);
    expect(await errorOf(await call(planId))).toEqual([409, { code: "INVALID_STATUS" }]);

    const active = await payPlan(USER, (await createPlan(USER, manualPlan)).id, payment);
    expect(await errorOf(await call(active.id))).toEqual([409, { code: "INVALID_STATUS" }]);
  });

  it("menjawab 401 PIN_WRONG lalu 423 PIN_LOCKED", async () => {
    expect(await errorOf(await call(planId, { pin: "000000" }))).toEqual([401, { code: "PIN_WRONG", attemptsLeft: 2 }]);
    await call(planId, { pin: "000000" });
    expect(await errorOf(await call(planId, { pin: "000000" }))).toEqual([
      423,
      { code: "PIN_LOCKED", lockedUntil: expect.stringMatching(/\+07:00$/) },
    ]);
  });

  it("menjawab 404 untuk rencana milik akun lain atau tidak dikenal", async () => {
    expect((await errorOf(await call(UNKNOWN_PLAN)))[0]).toBe(404);

    getSession.mockResolvedValue({ user: { id: OTHER_USER } });
    expect(await errorOf(await call(planId))).toEqual([404, { code: "NOT_FOUND" }]);
  });

  it("menjawab 400 kalau PIN bukan 6 angka dan 401 tanpa sesi", async () => {
    expect(await errorOf(await call(planId, { pin: "12" }))).toEqual([400, { code: "VALIDATION_ERROR" }]);

    getSession.mockResolvedValue(null);
    expect(await errorOf(await call(planId))).toEqual([401, { code: "UNAUTHORIZED" }]);
  });

  it("tidak menulis PIN ke log saat server gagal", async () => {
    planDb.plan.update.mockRejectedValueOnce(new Error("koneksi putus"));

    expect((await call(planId)).status).toBe(500);
    expect(logError).toHaveBeenCalledOnce();
    expect(logError.mock.calls.flat().map((entry) => `${entry} ${JSON.stringify(entry)} ${entry?.stack}`).join()).not.toMatch(
      new RegExp(PIN),
    );
  });
});
