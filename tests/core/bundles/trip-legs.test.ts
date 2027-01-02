import { toTripLegs } from "@buywaee/core";
import { describe, expect, it } from "vitest";

const people = { adults: 2, childAges: [] };

describe("toTripLegs", () => {
  it("mengubah perjalanan 1 kota menjadi ruas pergi dan pulang", () => {
    const search = { from: "jakarta", to: "yogyakarta", startDate: "2027-02-05", endDate: "2027-02-07", ...people };

    expect(toTripLegs({ ...search, modes: ["TRAIN"], hotelArea: "Malioboro" })).toEqual([
      { from: "jakarta", to: "yogyakarta", date: "2027-02-05", nights: 2, modes: ["TRAIN"], hotelArea: "Malioboro" },
      { from: "yogyakarta", to: "jakarta", date: "2027-02-07", nights: 0, modes: ["TRAIN"] },
    ]);
  });

  it("menghitung kota asal dan tanggal tiap ruas dari malam menginap", () => {
    const legs = toTripLegs({
      from: "jakarta",
      startDate: "2027-02-27",
      legs: [
        { to: "surabaya", nights: 0, mode: "PLANE" },
        { to: "malang", nights: 2, mode: "TRAIN" },
        { to: "jakarta", nights: 0 },
      ],
      ...people,
    });

    expect(legs).toMatchObject([
      { from: "jakarta", to: "surabaya", date: "2027-02-27", modes: ["PLANE"] },
      { from: "surabaya", to: "malang", date: "2027-02-27", modes: ["TRAIN"] },
      { from: "malang", to: "jakarta", date: "2027-03-01", modes: undefined },
    ]);
  });

  it("menolak perjalanan tanpa tujuan", () => {
    expect(() => toTripLegs({ from: "jakarta", startDate: "2027-02-05", ...people })).toThrow(/wajib diisi/);
  });
});
