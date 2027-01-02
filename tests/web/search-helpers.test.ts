// Pengujian hitungan tanggal untuk pencarian.
import { describe, expect, it } from "vitest";
import { addDays, daysBetween, defaultVisitDate } from "@/lib/search-helpers";

describe("search-helpers", () => {
  it("menambah dan menghitung hari melewati akhir bulan", () => {
    expect(addDays("2027-01-30", 3)).toBe("2027-02-02");
    expect(addDays("2027-03-01", -1)).toBe("2027-02-28");
    expect(daysBetween("2027-01-30", "2027-02-02")).toBe(3);
    expect(daysBetween("2027-02-07", "2027-02-05")).toBe(-2);
  });

  it("memilih hari kedua untuk wisata, atau hari yang sama kalau tidak menginap", () => {
    expect(defaultVisitDate("2027-02-05", "2027-02-07")).toBe("2027-02-06");
    expect(defaultVisitDate("2027-02-05", "2027-02-05")).toBe("2027-02-05");
  });
});
