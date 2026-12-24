import { apiErrorSchema, attractionQuerySchema } from "@buywaee/contracts";
import { AppError } from "@buywaee/core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ok, readQuery, withErrors } from "@/lib/api-route";

vi.mock("@buywaee/db", () => ({ db: {} }));

const logError = vi.spyOn(console, "error").mockImplementation(() => {});
beforeEach(() => logError.mockClear());

describe("withErrors", () => {
  it("meneruskan jawaban yang berhasil", async () => {
    const response = await withErrors(async () => ok("Berhasil", [1]))();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "success", message: "Berhasil", data: [1] });
  });

  it("mengubah AppError menjadi kode, status, dan pesannya", async () => {
    const response = await withErrors(async () => {
      throw new AppError("NOT_AVAILABLE", "Kursi sudah habis");
    })();

    expect(response.status).toBe(409);
    expect(apiErrorSchema.parse(await response.json())).toEqual({
      status: "error",
      message: "Kursi sudah habis",
      data: { code: "NOT_AVAILABLE" },
    });
    expect(logError).not.toHaveBeenCalled();
  });

  it("menyembunyikan isi error yang tidak dikenal dan mencatatnya di server", async () => {
    const error = new Error("rahasia");

    const response = await withErrors(async () => {
      throw error;
    })();
    const body = await response.text();

    expect(response.status).toBe(500);
    expect(apiErrorSchema.parse(JSON.parse(body)).data.code).toBe("INTERNAL_ERROR");
    expect(body).not.toContain("rahasia");
    expect(logError).toHaveBeenCalledWith(error);
  });
});

describe("readQuery", () => {
  const read = (query: string) => readQuery(new Request(`http://localhost/api?${query}`), attractionQuerySchema);

  it("mengubah query menjadi data sesuai skema", () => {
    expect(read("city=yogyakarta&date=2027-02-06&people=4")).toEqual({
      city: "yogyakarta",
      date: "2027-02-06",
      people: 4,
    });
  });

  it("melempar VALIDATION_ERROR kalau query salah", () => {
    expect(() => read("city=yogyakarta")).toThrow(expect.objectContaining({ code: "VALIDATION_ERROR" }));
  });
});
