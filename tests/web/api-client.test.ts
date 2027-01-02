// Pengujian unit klien HTTP api-client untuk respons sukses, kode error kontrak, dan endpoint belum tersedia.
import { errorCodeSchema } from "@buywaee/contracts";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ApiClientError,
  createBundlePlan,
  errorCodeMessage,
  getCities,
  getMe,
  getPlans,
  getTransports,
  payPlan,
} from "@/lib/api-client";

const mockJsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("api-client", () => {
  it("mengembalikan isi data dari respons sukses dan menyertakan cookie sesi", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      mockJsonResponse({ status: "success", message: "Profil ditemukan", data: { fullName: "Rina Wulandari", balance: 10_000_000 } }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const me = await getMe();

    expect(me).toEqual({ fullName: "Rina Wulandari", balance: 10_000_000 });
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/me",
      expect.objectContaining({ method: "GET", credentials: "include" }),
    );
  });

  it("membentuk query string pencarian transportasi sesuai kontrak", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      mockJsonResponse({ status: "success", message: "OK", data: [] }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await getTransports({ from: "jakarta", to: "yogyakarta", date: "2027-02-05", people: 4, mode: "TRAIN" });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/transports?from=jakarta&to=yogyakarta&date=2027-02-05&people=4&mode=TRAIN",
      expect.objectContaining({ method: "GET", credentials: "include" }),
    );
  });

  it("meneruskan kode error dan detail tambahan BUDGET_NOT_MET dari server", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      mockJsonResponse(
        {
          status: "error",
          message: "Tidak ada bundle yang masuk budget",
          data: { code: "BUDGET_NOT_MET", cheapestTotal: 4_700_000, suggestions: ["Kurangi 1 malam"] },
        },
        422,
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      createBundlePlan({
        from: "jakarta",
        to: "yogyakarta",
        startDate: "2027-02-05",
        endDate: "2027-02-07",
        adults: 2,
        childAges: [8, 5],
        budget: 3_000_000,
      }),
    ).rejects.toMatchObject({
      code: "BUDGET_NOT_MET",
      httpStatus: 422,
      details: { code: "BUDGET_NOT_MET", cheapestTotal: 4_700_000, suggestions: ["Kurangi 1 malam"] },
    });
  });

  it("membedakan 404 HTML (endpoint belum terpasang) dari 404 JSON NOT_FOUND", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response("<html>Not Found</html>", { status: 404, headers: { "content-type": "text/html" } }))
      .mockResolvedValueOnce(
        mockJsonResponse({ status: "error", message: "Rencana tidak ditemukan", data: { code: "NOT_FOUND" } }, 404),
      );
    vi.stubGlobal("fetch", fetchMock);

    let firstError: unknown;
    try {
      await getPlans();
    } catch (err) {
      firstError = err;
    }
    expect((firstError as ApiClientError).code).toBe("ENDPOINT_UNAVAILABLE");

    let secondError: unknown;
    try {
      await payPlan("p1", { expectedTotal: 4_700_000, pin: "123456", passengers: [{ fullName: "Rina", age: 34 }] });
    } catch (err) {
      secondError = err;
    }
    expect(secondError).toBeInstanceOf(ApiClientError);
    expect((secondError as ApiClientError).code).toBe("NOT_FOUND");
  });

  it("melempar NETWORK_ERROR jika fetch gagal terhubung ke server", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValueOnce(new TypeError("Failed to fetch")));

    await expect(getCities()).rejects.toMatchObject({ code: "NETWORK_ERROR", httpStatus: 0 });
  });

  it("memetakan seluruh 13 kode error kontrak ke pesan Bahasa Indonesia saat pesan server kosong", () => {
    for (const code of errorCodeSchema.options) {
      expect(errorCodeMessage(code, "").length).toBeGreaterThan(10);
    }
    expect(errorCodeMessage("PRICE_CHANGED", "  ")).toContain("Harga berubah");
    expect(errorCodeMessage("PIN_WRONG", "PIN salah. Sisa 2 kali.")).toBe("PIN salah. Sisa 2 kali.");
    // Pesan umum dari server tidak memberi tahu pengguna harus apa
    expect(errorCodeMessage("INTERNAL_ERROR", "Terjadi kesalahan di server")).toContain("coba lagi");
  });
});
