// Uji kontrak endpoint POST /api/repairs/:optionId/approve (Docs/API.md, endpoint 14).
import { apiErrorSchema, apiSuccessSchema, planSchema } from "@buywaee/contracts";
import { createPlan, createRepairs, disruptPlan, payPlan } from "@buywaee/core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/repairs/[optionId]/approve/route";
import { planDb, profiles, resetDb, transports } from "../../helpers/plan-db";
import { manualPlan, OTHER_USER, payment, PIN, UNKNOWN_PLAN, USER } from "../../helpers/rina";

const getSession = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth", () => ({ auth: { api: { getSession } } }));
vi.mock("@buywaee/db", async () => ({ db: (await import("../../helpers/plan-db")).planDb }));

const logError = vi.spyOn(console, "error").mockImplementation(() => {});
const call = (optionId: string, body: unknown = { pin: PIN }) =>
  POST(new Request(`http://localhost/api/repairs/${optionId}/approve`, { method: "POST", body: JSON.stringify(body) }), {
    params: Promise.resolve({ optionId }),
  });
const errorOf = async (response: Response) => [response.status, apiErrorSchema.parse(await response.json()).data];

let cheapestId: string;
let comfortableId: string;

beforeEach(async () => {
  resetDb();
  logError.mockClear();
  vi.useFakeTimers({ now: new Date("2026-12-30T10:00:00+07:00") });
  vi.stubEnv("DEMO_NOW", "2027-02-05T06:00:00+07:00");
  getSession.mockReset().mockResolvedValue({ user: { id: USER } });

  const active = await payPlan(USER, (await createPlan(USER, manualPlan)).id, payment);
  const outbound = active.items.find((item) => item.type === "TRANSPORT" && !item.dependsOnItemId)!;
  const disrupted = await disruptPlan(USER, { itemId: outbound.id, type: "CANCELED" });
  const options = await createRepairs(USER, disrupted.id);
  cheapestId = options.find((option) => option.label === "CHEAPEST")!.id;
  comfortableId = options.find((option) => option.label === "COMFORTABLE")!.id;
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe("POST /api/repairs/:optionId/approve", () => {
  it("menjawab 200 dengan rencana ACTIVE sesuai kontrak", async () => {
    const response = await call(cheapestId);

    expect(response.status).toBe(200);
    const { data } = apiSuccessSchema(planSchema).parse(await response.json());
    expect(data).toMatchObject({ status: "ACTIVE", disruption: null, repairOptions: [], total: 4_500_000 });
  });

  it("menjawab 410 OPTION_EXPIRED setelah waktu tahan 15 menit lewat", async () => {
    vi.advanceTimersByTime(15 * 60 * 1000 + 1);

    expect(await errorOf(await call(cheapestId))).toEqual([410, { code: "OPTION_EXPIRED" }]);
  });

  it("menjawab 409 NOT_AVAILABLE saat kursi pengganti habis", async () => {
    transports.find((row) => row.id === "trn-sl72-20270205")!.seatsLeft = 2;

    expect(await errorOf(await call(cheapestId))).toEqual([409, { code: "NOT_AVAILABLE" }]);
  });

  it("menjawab 409 INVALID_STATUS saat disetujui dua kali", async () => {
    await call(cheapestId);

    expect(await errorOf(await call(cheapestId))).toEqual([409, { code: "INVALID_STATUS" }]);
  });

  it("menjawab 409 INSUFFICIENT_BALANCE saat saldo kurang", async () => {
    profiles.find((row) => row.id === USER)!.balance = 0;

    expect(await errorOf(await call(comfortableId))).toEqual([409, expect.objectContaining({ code: "INSUFFICIENT_BALANCE" })]);
  });

  it("menjawab 401 PIN_WRONG beserta sisa percobaan, lalu 423 PIN_LOCKED", async () => {
    expect(await errorOf(await call(cheapestId, { pin: "000000" }))).toEqual([401, { code: "PIN_WRONG", attemptsLeft: 2 }]);
    await call(cheapestId, { pin: "000000" });
    expect(await errorOf(await call(cheapestId, { pin: "000000" }))).toEqual([
      423,
      { code: "PIN_LOCKED", lockedUntil: expect.stringMatching(/\+07:00$/) },
    ]);
  });

  it("menjawab 404 untuk pilihan milik akun lain atau tidak dikenal", async () => {
    expect((await errorOf(await call(UNKNOWN_PLAN)))[0]).toBe(404);

    getSession.mockResolvedValue({ user: { id: OTHER_USER } });
    expect(await errorOf(await call(cheapestId))).toEqual([404, { code: "NOT_FOUND" }]);
  });

  it("menjawab 400 kalau PIN bukan 6 angka dan 401 tanpa sesi", async () => {
    expect(await errorOf(await call(cheapestId, { pin: "12" }))).toEqual([400, { code: "VALIDATION_ERROR" }]);

    getSession.mockResolvedValue(null);
    expect(await errorOf(await call(cheapestId))).toEqual([401, { code: "UNAUTHORIZED" }]);
  });

  it("tidak menulis PIN ke log saat server gagal", async () => {
    planDb.plan.update.mockRejectedValueOnce(new Error("koneksi putus"));

    expect((await call(cheapestId)).status).toBe(500);
    expect(logError).toHaveBeenCalledOnce();
    expect(logError.mock.calls.flat().map((entry) => `${entry} ${JSON.stringify(entry)} ${entry?.stack}`).join()).not.toMatch(
      new RegExp(PIN),
    );
  });
});
