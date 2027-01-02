// Uji kontrak endpoint POST /api/demo/disrupt (Docs/API.md, endpoint 19).
import { apiErrorSchema, apiSuccessSchema, planSchema } from "@buywaee/contracts";
import { createPlan, payPlan } from "@buywaee/core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/demo/disrupt/route";
import { resetDb } from "../../helpers/plan-db";
import { manualPlan, OTHER_USER, payment, UNKNOWN_PLAN, USER } from "../../helpers/rina";

const getSession = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth", () => ({ auth: { api: { getSession } } }));
vi.mock("@buywaee/db", async () => ({ db: (await import("../../helpers/plan-db")).planDb }));

const call = (body: unknown) =>
  POST(new Request("http://localhost/api/demo/disrupt", { method: "POST", body: JSON.stringify(body) }));
const errorOf = async (response: Response) => [response.status, apiErrorSchema.parse(await response.json())];

let outboundId: string;
let hotelId: string;

beforeEach(async () => {
  resetDb();
  getSession.mockReset().mockResolvedValue({ user: { id: USER } });
  const draft = await createPlan(USER, manualPlan);
  const active = await payPlan(USER, draft.id, payment);
  outboundId = active.items.find((item) => item.type === "TRANSPORT" && !item.dependsOnItemId)!.id;
  hotelId = active.items.find((item) => item.type === "HOTEL")!.id;
});

describe("POST /api/demo/disrupt", () => {
  it("menjawab 200 dengan rencana DISRUPTED untuk CANCELED dan DELAYED", async () => {
    const response = await call({ itemId: outboundId, type: "CANCELED", delayMinutes: null });

    expect(response.status).toBe(200);
    const { data } = apiSuccessSchema(planSchema).parse(await response.json());
    expect(data).toMatchObject({ status: "DISRUPTED", disruption: { itemId: outboundId, type: "CANCELED" } });
  });

  it("menjawab 400 dengan pesan jelas kalau DELAYED tanpa delayMinutes", async () => {
    const [status, body] = await errorOf(await call({ itemId: outboundId, type: "DELAYED", delayMinutes: null }));

    expect(status).toBe(400);
    expect(body).toMatchObject({ message: "delayMinutes wajib untuk DELAYED", data: { code: "VALIDATION_ERROR" } });
  });

  it("menjawab 400 kalau item bukan transportasi", async () => {
    const [status, body] = await errorOf(await call({ itemId: hotelId, type: "CANCELED" }));

    expect(status).toBe(400);
    expect(body).toMatchObject({ data: { code: "VALIDATION_ERROR" } });
  });

  it("menjawab 404 untuk item milik akun lain atau tidak dikenal", async () => {
    expect((await errorOf(await call({ itemId: UNKNOWN_PLAN, type: "CANCELED" })))[0]).toBe(404);

    getSession.mockResolvedValue({ user: { id: OTHER_USER } });
    const [status, body] = await errorOf(await call({ itemId: outboundId, type: "CANCELED" }));
    expect(status).toBe(404);
    expect(body).toMatchObject({ data: { code: "NOT_FOUND" } });
  });

  it("menjawab 409 kalau rencana sudah DISRUPTED atau masih DRAFT", async () => {
    await call({ itemId: outboundId, type: "CANCELED" });
    expect(await errorOf(await call({ itemId: outboundId, type: "CANCELED" }))).toEqual([
      409,
      expect.objectContaining({ data: { code: "INVALID_STATUS" } }),
    ]);

    const draft = await createPlan(USER, manualPlan);
    const draftOutbound = draft.items.find((item) => item.type === "TRANSPORT" && !item.dependsOnItemId)!.id;
    expect(await errorOf(await call({ itemId: draftOutbound, type: "CANCELED" }))).toEqual([
      409,
      expect.objectContaining({ data: { code: "INVALID_STATUS" } }),
    ]);
  });

  it("menjawab 401 tanpa sesi", async () => {
    getSession.mockResolvedValue(null);

    const [status, body] = await errorOf(await call({ itemId: outboundId, type: "CANCELED" }));
    expect(status).toBe(401);
    expect(body).toMatchObject({ data: { code: "UNAUTHORIZED" } });
  });
});
