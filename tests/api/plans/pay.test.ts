import { apiErrorSchema, apiSuccessSchema, planSchema } from "@buywaee/contracts";
import { createPlan } from "@buywaee/core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/plans/[planId]/pay/route";
import { planDb, plans, profiles, resetDb, transports } from "../../helpers/plan-db";
import { manualPlan, OTHER_USER, outbound, payment, PIN, USER } from "../../helpers/rina";

const getSession = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth", () => ({ auth: { api: { getSession } } }));
vi.mock("@buywaee/db", async () => ({ db: (await import("../../helpers/plan-db")).planDb }));

const logError = vi.spyOn(console, "error").mockImplementation(() => {});
const call = (planId: string, body: unknown = payment) =>
  POST(new Request(`http://localhost/api/plans/${planId}/pay`, { method: "POST", body: JSON.stringify(body) }), {
    params: Promise.resolve({ planId }),
  });
const errorOf = async (response: Response) => [response.status, apiErrorSchema.parse(await response.json()).data];

let planId: string;
beforeEach(async () => {
  resetDb();
  logError.mockClear();
  getSession.mockReset().mockResolvedValue({ user: { id: USER } });
  planId = (await createPlan(USER, manualPlan)).id;
});

describe("POST /api/plans/:planId/pay", () => {
  it("menjawab rencana ACTIVE beserta kode pesanan sesuai kontrak", async () => {
    const response = await call(planId);

    expect(response.status).toBe(200);
    const { data } = apiSuccessSchema(planSchema).parse(await response.json());
    expect(data).toMatchObject({ id: planId, status: "ACTIVE", passengers: payment.passengers });
    expect(data.items.every((item) => item.bookingCode)).toBe(true);
  });

  it("menjawab 409 saat dibayar dua kali", async () => {
    await call(planId);

    expect(await errorOf(await call(planId))).toEqual([409, { code: "INVALID_STATUS" }]);
  });

  it("menjawab 401 beserta sisa percobaan, lalu 423 beserta jam bukanya", async () => {
    const wrong = { ...payment, pin: "000000" };

    expect(await errorOf(await call(planId, wrong))).toEqual([401, { code: "PIN_WRONG", attemptsLeft: 2 }]);
    await call(planId, wrong);
    expect(await errorOf(await call(planId, wrong))).toEqual([
      423,
      { code: "PIN_LOCKED", lockedUntil: expect.stringMatching(/\+07:00$/) },
    ]);
  });

  it.each([
    ["PRICE_CHANGED", () => (transports.find((row) => row.id === outbound.refId)!.price += 1)],
    ["NOT_AVAILABLE", () => (transports.find((row) => row.id === outbound.refId)!.seatsLeft = 3)],
    ["INSUFFICIENT_BALANCE", () => (profiles[0].balance = 0)],
  ])("menjawab 409 %s tanpa mengaktifkan rencana", async (code, change) => {
    change();

    expect(await errorOf(await call(planId))).toEqual([409, expect.objectContaining({ code })]);
    expect(plans[0].status).toBe("DRAFT");
  });

  it("menjawab 404 untuk rencana milik akun lain", async () => {
    getSession.mockResolvedValue({ user: { id: OTHER_USER } });

    expect(await errorOf(await call(planId))).toEqual([404, { code: "NOT_FOUND" }]);
  });

  it("menjawab 400 kalau PIN bukan 6 angka", async () => {
    expect(await errorOf(await call(planId, { ...payment, pin: "12" }))).toEqual([400, { code: "VALIDATION_ERROR" }]);
  });

  it("menjawab 401 tanpa sesi", async () => {
    getSession.mockResolvedValue(null);

    expect(await errorOf(await call(planId))).toEqual([401, { code: "UNAUTHORIZED" }]);
  });

  it("tidak menulis PIN ke log, juga saat server gagal", async () => {
    planDb.plan.updateMany.mockRejectedValueOnce(new Error("koneksi putus"));

    expect((await call(planId)).status).toBe(500);
    await call(planId, { ...payment, pin: "000000" });

    expect(logError).toHaveBeenCalledOnce();
    expect(logError.mock.calls.flat().map((entry) => `${entry} ${JSON.stringify(entry)} ${entry?.stack}`).join()).not.toMatch(
      new RegExp(`${PIN}|000000`),
    );
  });
});
