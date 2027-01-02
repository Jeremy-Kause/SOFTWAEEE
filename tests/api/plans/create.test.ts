import { apiErrorSchema, apiSuccessSchema, planSchema } from "@buywaee/contracts";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/plans/route";
import { planDb, plans } from "../../helpers/plan-db";
import { attraction, manualPlan, outbound, USER } from "../../helpers/rina";

const getSession = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth", () => ({ auth: { api: { getSession } } }));
vi.mock("@buywaee/db", async () => ({ db: (await import("../../helpers/plan-db")).planDb }));

const call = (body: unknown) =>
  POST(new Request("http://localhost/api/plans", { method: "POST", body: JSON.stringify(body) }));

beforeEach(() => {
  plans.length = 0;
  getSession.mockReset().mockResolvedValue({ user: { id: USER } });
});

describe("POST /api/plans", () => {
  it("menjawab 201 dengan rencana DRAFT milik pemilik sesi", async () => {
    const response = await call({ ...manualPlan, userId: "orang-lain" });

    expect(response.status).toBe(201);
    const { data } = apiSuccessSchema(planSchema).parse(await response.json());
    expect(data).toMatchObject({ status: "DRAFT", total: 4_700_000 });
    expect(plans).toMatchObject([{ id: data.id, userId: USER }]);
  });

  it("menjawab 400 dengan bagian yang bentrok kalau jadwalnya tidak cocok", async () => {
    const response = await call({ ...manualPlan, items: [outbound, { ...attraction, date: "2027-02-05" }] });

    expect(response.status).toBe(400);
    const { data, message } = apiErrorSchema.parse(await response.json());
    expect(data.code).toBe("VALIDATION_ERROR");
    expect(message).toContain("Taman Sari");
  });

  it("menjawab 409 kalau kursi tidak cukup", async () => {
    planDb.repairChange.findMany.mockResolvedValueOnce([
      {
        transportId: outbound.refId,
        option: { disruptionId: "d1", expiresAt: new Date(Date.now() + 60_000) },
        planItem: { quantity: 100 },
      },
    ]);

    const response = await call({ ...manualPlan, items: [outbound] });

    expect(response.status).toBe(409);
    expect(apiErrorSchema.parse(await response.json()).data.code).toBe("NOT_AVAILABLE");
  });

  it("menjawab 400 kalau tidak ada pesanan", async () => {
    const response = await call({ ...manualPlan, items: [] });

    expect(response.status).toBe(400);
    expect(apiErrorSchema.parse(await response.json()).data.code).toBe("VALIDATION_ERROR");
  });

  it("menjawab 401 tanpa sesi", async () => {
    getSession.mockResolvedValue(null);

    const response = await call(manualPlan);

    expect(response.status).toBe(401);
    expect(apiErrorSchema.parse(await response.json()).data.code).toBe("UNAUTHORIZED");
  });
});
