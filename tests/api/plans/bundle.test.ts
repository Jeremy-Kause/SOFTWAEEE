import { apiErrorSchema, apiSuccessSchema, budgetNotMetSchema, planSchema } from "@buywaee/contracts";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/plans/[planId]/route";
import { POST } from "@/app/api/plans/bundle/route";
import { plans } from "../../helpers/plan-db";
import { trip, USER } from "../../helpers/rina";

const getSession = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth", () => ({ auth: { api: { getSession } } }));
vi.mock("@buywaee/db", async () => ({ db: (await import("../../helpers/plan-db")).planDb }));

const url = "http://localhost/api/plans/bundle";
const call = (body: unknown) => POST(new Request(url, { method: "POST", body: JSON.stringify(body) }));
const request = { ...trip, budget: 6_000_000, modes: ["TRAIN"], hotelArea: "Malioboro", notes: "anak gampang mabuk" };

beforeEach(() => {
  plans.length = 0;
  getSession.mockReset().mockResolvedValue({ user: { id: USER } });
});

describe("POST /api/plans/bundle", () => {
  it("menjawab 201 dengan bundle DRAFT, sama dengan isi rencana yang tersimpan", async () => {
    const response = await call({ ...request, userId: "orang-lain" });

    expect(response.status).toBe(201);
    const { data } = apiSuccessSchema(planSchema).parse(await response.json());
    expect(data).toMatchObject({ status: "DRAFT", total: 4_700_000, history: [{ actor: "AGENT" }] });
    expect(data.items.map((item) => item.dependsOnItemId)).toEqual([null, ...Array(3).fill(data.items[0].id)]);
    expect(plans).toMatchObject([{ id: data.id, userId: USER }]);

    const saved = await GET(new Request(url), { params: Promise.resolve({ planId: data.id }) });
    expect((await saved.json()).data).toEqual(data);
  });

  it("menjawab 422 beserta saran kalau budget kurang", async () => {
    const response = await call({ ...request, budget: 3_000_000 });

    expect(response.status).toBe(422);
    const { data } = apiErrorSchema.parse(await response.json());
    expect(budgetNotMetSchema.parse(data).suggestions.length).toBeGreaterThanOrEqual(2);
    expect(plans).toEqual([]);
  });

  it("menjawab 400 kalau kebutuhan tidak lengkap", async () => {
    const response = await call(trip);

    expect(response.status).toBe(400);
    expect(apiErrorSchema.parse(await response.json()).data.code).toBe("VALIDATION_ERROR");
  });

  it("menjawab 401 tanpa sesi", async () => {
    getSession.mockResolvedValue(null);

    const response = await call(request);

    expect(response.status).toBe(401);
    expect(apiErrorSchema.parse(await response.json()).data.code).toBe("UNAUTHORIZED");
  });
});
