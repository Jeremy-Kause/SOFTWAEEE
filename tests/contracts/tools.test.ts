import { saveTripBrief, searchHotels, searchRoutes, toolInputSchemas } from "@buywaee/contracts";
import { describe, expect, it } from "vitest";

describe("kontrak tool", () => {
  it("menerima contoh body trip-briefs dari Docs/API.md", () => {
    const body = {
      purpose: "liburan",
      originId: "cty_jakarta",
      destinationId: "cty_yogyakarta",
      departDate: "2027-02-05",
      tripType: "pulang_pergi",
      returnDate: "2027-02-07",
      adults: 2,
      childAges: [8, 5],
      infants: 0,
      modes: ["pesawat", "kereta", "bus"],
      needHotel: true,
      areaId: "area_malioboro",
      requiredFacilities: [],
      budget: 6000000,
      priority: "seimbang",
    };
    expect(saveTripBrief.parse(body)).toEqual(body);
  });

  it("mengisi usia anak dan bayi dengan nilai awal", () => {
    const q = searchRoutes.parse({ from: "cty_jakarta", to: "cty_yogyakarta", date: "2027-02-05", adults: 2 });
    expect(q.childAges).toEqual([]);
    expect(q.infants).toBe(0);
  });

  it("menolak pencarian hotel tanpa cityId atau areaId", () => {
    const base = { checkIn: "2027-02-05", checkOut: "2027-02-07", adults: 2 };
    expect(searchHotels.safeParse(base).success).toBe(false);
    expect(searchHotels.safeParse({ ...base, areaId: "area_malioboro" }).success).toBe(true);
  });

  it("punya 19 tool dan tidak memuat keputusan persetujuan atau konfirmasi PIN", () => {
    const names = Object.keys(toolInputSchemas);
    expect(names).toHaveLength(19);
    expect(names.filter((n) => /decision|confirm|pin/.test(n))).toEqual([]);
  });
});
