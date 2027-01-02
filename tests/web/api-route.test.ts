import {
  apiErrorSchema,
  attractionQuerySchema,
  budgetNotMetSchema,
  bundleRequestSchema,
  pinRequestSchema,
} from "@buywaee/contracts";
import { AppError } from "@buywaee/core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ok, readBody, readQuery, withErrors } from "@/lib/api-route";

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

  it("mengirim data tambahan dari AppError sesuai kontrak", async () => {
    const details = { cheapestTotal: 4_300_000, suggestions: ["Kurangi 1 malam menginap"] };

    const response = await withErrors(async () => {
      throw new AppError("BUDGET_NOT_MET", "Budget belum cukup", details);
    })();

    expect(response.status).toBe(422);
    expect(budgetNotMetSchema.parse((await response.json()).data)).toEqual({ code: "BUDGET_NOT_MET", ...details });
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

describe("ok", () => {
  it("bisa menjawab 201 untuk data yang baru dibuat", () => {
    expect(ok("Rencana dibuat", {}, 201).status).toBe(201);
  });
});

describe("readBody", () => {
  const read = (body: string) =>
    readBody(new Request("http://localhost/api", { method: "POST", body }), pinRequestSchema);

  it("mengubah isi request menjadi data sesuai skema", async () => {
    expect(await read('{"pin":"123456"}')).toEqual({ pin: "123456" });
  });

  it.each([
    ["JSON rusak", "{"],
    ["isi kosong", ""],
    ["data tidak sesuai skema", '{"pin":"12"}'],
  ])("melempar VALIDATION_ERROR kalau %s", async (_case, body) => {
    await expect(read(body)).rejects.toMatchObject({ code: "VALIDATION_ERROR", message: "Isi request tidak sesuai" });
  });

  it("meneruskan pesan refine khusus dari skema Zod", async () => {
    const body = JSON.stringify({
      from: "jakarta",
      startDate: "2027-02-05",
      adults: 4,
      childAges: [8, 5, 3],
      budget: 6_000_000,
      to: "yogyakarta",
      endDate: "2027-02-07",
    });

    await expect(readBody(new Request("http://localhost/api", { method: "POST", body }), bundleRequestSchema)).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
      message: "Jumlah seluruh penumpang maksimal 6 orang",
    });
  });
});
