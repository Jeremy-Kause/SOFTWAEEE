import { apiErrorSchema, apiSuccessSchema, attractionsSchema } from "@buywaee/contracts";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/attractions/route";

const { getSession, findAttractions } = vi.hoisted(() => ({ getSession: vi.fn(), findAttractions: vi.fn() }));
vi.mock("@/lib/auth", () => ({ auth: { api: { getSession } } }));
vi.mock("@buywaee/db", () => ({ db: { attraction: { findMany: findAttractions } } }));

const tamanSari = {
  id: "atr-taman-sari",
  name: "Taman Sari",
  description: "Bekas taman istana dengan kolam dan lorong bawah tanah.",
  openTime: "09:00",
  closeTime: "15:00",
  price: 100_000,
  closedDays: [],
};
const call = (query: string) => GET(new Request(`http://localhost/api/attractions?${query}`));

beforeEach(() => {
  findAttractions.mockReset();
  getSession.mockReset().mockResolvedValue({ user: { id: "u1" } });
});

describe("GET /api/attractions", () => {
  it("menjawab hasil pencarian sesuai kontrak", async () => {
    findAttractions.mockResolvedValueOnce([tamanSari]);

    const response = await call("city=yogyakarta&date=2027-02-06&people=4");

    expect(response.status).toBe(200);
    const { data } = apiSuccessSchema(attractionsSchema).parse(await response.json());
    expect(data).toMatchObject([{ id: "atr-taman-sari", totalPrice: 400_000 }]);
  });

  it("menjawab 400 tanpa people", async () => {
    const response = await call("city=yogyakarta&date=2027-02-06");

    expect(response.status).toBe(400);
    expect(apiErrorSchema.parse(await response.json()).data.code).toBe("VALIDATION_ERROR");
    expect(findAttractions).not.toHaveBeenCalled();
  });

  it("menjawab 401 tanpa sesi", async () => {
    getSession.mockResolvedValue(null);

    const response = await call("");

    expect(response.status).toBe(401);
    expect(apiErrorSchema.parse(await response.json()).data.code).toBe("UNAUTHORIZED");
  });
});
