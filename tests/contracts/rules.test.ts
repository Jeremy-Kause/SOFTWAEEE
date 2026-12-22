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
});
