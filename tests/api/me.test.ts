import { apiErrorSchema, apiSuccessSchema, meSchema } from "@buywaee/contracts";
import { describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/me/route";

const { getSession, findProfile } = vi.hoisted(() => ({ getSession: vi.fn(), findProfile: vi.fn() }));
vi.mock("@/lib/auth", () => ({ auth: { api: { getSession } } }));
vi.mock("@buywaee/db", () => ({ db: { profile: { findUniqueOrThrow: findProfile } } }));

const call = (query = "") => GET(new Request(`http://localhost/api/me${query}`));

describe("GET /api/me", () => {
  it("menjawab nama dan saldo pemilik sesi, bukan userId dari query", async () => {
    getSession.mockResolvedValueOnce({ user: { id: "u1" } });
    findProfile.mockResolvedValueOnce({ fullName: "Rina Wulandari", balance: 10_000_000 });

    const response = await call("?userId=orang-lain");

    expect(response.status).toBe(200);
    expect(apiSuccessSchema(meSchema).parse(await response.json()).data).toEqual({
      fullName: "Rina Wulandari",
      balance: 10_000_000,
    });
    // PIN tidak ikut diambil dari database
    expect(findProfile).toHaveBeenCalledWith({ where: { id: "u1" }, select: { fullName: true, balance: true } });
  });

  it("menjawab 401 tanpa sesi", async () => {
    getSession.mockResolvedValueOnce(null);

    const response = await call();

    expect(response.status).toBe(401);
    expect(apiErrorSchema.parse(await response.json()).data.code).toBe("UNAUTHORIZED");
  });
});
