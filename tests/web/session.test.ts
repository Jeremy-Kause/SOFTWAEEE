import { apiErrorSchema } from "@buywaee/contracts";
import { describe, expect, it, vi } from "vitest";
import { ok } from "@/lib/api-route";
import { withSession } from "@/lib/session";

const getSession = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth", () => ({ auth: { api: { getSession } } }));
vi.mock("@buywaee/db", () => ({ db: {} }));

const request = new Request("http://localhost/api/me");

describe("withSession", () => {
  it("memberi userId dari sesi, beserta konteks route", async () => {
    getSession.mockResolvedValueOnce({ user: { id: "u1" } });
    const handler = vi.fn(async (_request: Request, userId: string, context: { id: string }) =>
      ok("Berhasil", { userId, ...context }),
    );

    const response = await withSession(handler)(request, { id: "p1" });

    expect((await response.json()).data).toEqual({ userId: "u1", id: "p1" });
    expect(getSession).toHaveBeenCalledWith({ headers: request.headers });
  });

  it("menjawab 401 tanpa sesi dan tidak menjalankan route", async () => {
    getSession.mockResolvedValueOnce(null);
    const handler = vi.fn();

    const response = await withSession(handler)(request);

    expect(response.status).toBe(401);
    expect(apiErrorSchema.parse(await response.json()).data.code).toBe("UNAUTHORIZED");
    expect(handler).not.toHaveBeenCalled();
  });

  it("menjawab 500 sesuai kontrak kalau sesi gagal dibaca", async () => {
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    getSession.mockRejectedValueOnce(new Error("ECONNREFUSED"));

    const response = await withSession(vi.fn())(request);

    expect(response.status).toBe(500);
    expect(apiErrorSchema.parse(await response.json()).data.code).toBe("INTERNAL_ERROR");
  });
});
