import * as c from "@buywaee/contracts";
import { describe, expect, it } from "vitest";

const trip = { from: "jakarta", to: "yogyakarta", startDate: "2027-02-05", endDate: "2027-02-07", adults: 2, childAges: [8, 5] };

describe("aturan masukan", () => {
  it("query mengubah people dari teks menjadi angka", () => {
    const query = { from: "jakarta", to: "yogyakarta", date: "2027-02-05", people: "4" };

    expect(c.transportQuerySchema.parse(query).people).toBe(4);
  });

  it("menolak check-out yang tidak setelah check-in", () => {
    const query = { city: "yogyakarta", checkIn: "2027-02-05", checkOut: "2027-02-05", people: 4 };

    expect(c.hotelQuerySchema.safeParse(query).success).toBe(false);
  });

  it("menolak tanggal pulang sebelum tanggal pergi", () => {
    const body = { ...trip, endDate: "2027-02-04", budget: 6000000 };

    expect(c.bundleRequestSchema.safeParse(body).success).toBe(false);
  });

  describe("bundle beberapa kota", () => {
    const { to: _to, endDate: _endDate, ...start } = trip;
    const legs = [
      { to: "surabaya", nights: 0, mode: "PLANE" },
      { to: "malang", nights: 2, mode: "TRAIN", timeWindow: "MORNING" },
      { to: "jakarta", nights: 0 },
    ];
    const isValid = (change: object) => c.bundleRequestSchema.safeParse({ ...start, budget: 6000000, ...change }).success;

    it("menerima legs tanpa to dan endDate", () => {
      expect(isValid({ legs })).toBe(true);
    });

    it.each([
      ["tanpa tujuan sama sekali", {}],
      ["tujuan tanpa tanggal pulang", { to: "malang" }],
      ["ruas terakhir menginap", { legs: [legs[1], { to: "jakarta", nights: 1 }] }],
      ["tidak menginap di mana pun", { legs: [legs[0], legs[2]] }],
      ["dua kota berurutan sama", { legs: [{ to: "jakarta", nights: 1 }, { to: "malang", nights: 0 }] }],
      ["hanya satu ruas", { legs: [legs[2]] }],
      ["lebih dari 8 ruas", { legs: Array.from({ length: 9 }, (_, i) => ({ to: i % 2 ? "jakarta" : "malang", nights: i < 8 ? 1 : 0 })) }],
    ])("menolak %s", (_case, change) => {
      expect(isValid(change)).toBe(false);
    });
  });

  it("mewajibkan delayMinutes hanya untuk keterlambatan", () => {
    expect(c.disruptRequestSchema.safeParse({ itemId: "i1", type: "DELAYED" }).success).toBe(false);
    expect(c.disruptRequestSchema.safeParse({ itemId: "i1", type: "DELAYED", delayMinutes: 90 }).success).toBe(true);
    expect(c.disruptRequestSchema.safeParse({ itemId: "i1", type: "CANCELED" }).success).toBe(true);
  });

  it("menolak PIN selain 6 angka", () => {
    expect(c.pinRequestSchema.safeParse({ pin: "12345" }).success).toBe(false);
    expect(c.pinRequestSchema.safeParse({ pin: "abcdef" }).success).toBe(false);
  });

  it("membuang userId yang dikirim klien", () => {
    const parsed = c.bundleRequestSchema.parse({ ...trip, budget: 6000000, userId: "orang-lain" });

    expect(parsed).not.toHaveProperty("userId");
  });

  it("membatasi jumlah penumpang maksimal 6 orang", () => {
    expect(c.transportQuerySchema.safeParse({ from: "jakarta", to: "yogyakarta", date: "2027-02-05", people: 7 }).success).toBe(false);
    expect(c.bundleRequestSchema.safeParse({ ...trip, adults: 5, childAges: [8, 5], budget: 6000000 }).success).toBe(false);
    expect(c.createPlanRequestSchema.safeParse({ ...trip, adults: 4, childAges: [8, 5, 3], budget: null, items: [{ type: "TRANSPORT", refId: "trn-1" }] }).success).toBe(false);
    expect(c.bundleRequestSchema.safeParse({ ...trip, adults: 4, childAges: [8, 5], budget: 6000000 }).success).toBe(true);
  });
});
