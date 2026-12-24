import { apiErrorSchema, apiSuccessSchema, healthSchema } from "@buywaee/contracts";
import { describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/health/route";

// Database diganti tiruan supaya test jalan tanpa database sungguhan
const queryRaw = vi.hoisted(() => vi.fn());
vi.mock("@buywaee/db", () => ({ db: { $queryRaw: queryRaw } }));

describe("GET /api/health", () => {
  it("menjawab 200 sesuai kontrak saat database terjangkau", async () => {
    queryRaw.mockResolvedValueOnce([{ "?column?": 1 }]);

    const response = await GET();

    expect(response.status).toBe(200);
    expect(apiSuccessSchema(healthSchema).parse(await response.json()).data.database).toBe("ok");
  });

  it("menjawab 500 dengan kode error saat database tidak terjangkau", async () => {
    queryRaw.mockRejectedValueOnce(new Error("ECONNREFUSED"));

    const response = await GET();

    expect(response.status).toBe(500);
    expect(apiErrorSchema.parse(await response.json()).data.code).toBe("INTERNAL_ERROR");
  });
});
