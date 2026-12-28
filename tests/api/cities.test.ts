import { apiErrorSchema, apiSuccessSchema, citiesSchema } from "@buywaee/contracts";
import { describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/cities/route";

const { getSession, findCities } = vi.hoisted(() => ({ getSession: vi.fn(), findCities: vi.fn() }));
vi.mock("@/lib/auth", () => ({ auth: { api: { getSession } } }));
vi.mock("@buywaee/db", () => ({ db: { city: { findMany: findCities } } }));

const call = () => GET(new Request("http://localhost/api/cities"));

describe("GET /api/cities", () => {
  it("menjawab daftar kota sesuai kontrak", async () => {
    getSession.mockResolvedValueOnce({ user: { id: "u1" } });
    findCities.mockResolvedValueOnce([{ id: "jakarta", name: "Jakarta" }]);

    const response = await call();

    expect(response.status).toBe(200);
    expect(apiSuccessSchema(citiesSchema).parse(await response.json()).data).toEqual([{ id: "jakarta", name: "Jakarta" }]);
  });

  it("menjawab 401 tanpa sesi", async () => {
    getSession.mockResolvedValueOnce(null);

    const response = await call();

    expect(response.status).toBe(401);
    expect(apiErrorSchema.parse(await response.json()).data.code).toBe("UNAUTHORIZED");
  });
});
