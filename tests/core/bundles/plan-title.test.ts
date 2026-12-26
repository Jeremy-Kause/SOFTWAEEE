import { planTitle } from "@buywaee/core";
import { describe, expect, it } from "vitest";

describe("planTitle", () => {
    it("menulis nama bulan sekali kalau bulannya sama", () => {
        expect(planTitle("Jakarta", "Yogyakarta", "2027-02-05", "2027-02-07")).toBe("Jakarta–Yogyakarta, 5–7 Februari");
    });

    it("menulis kedua bulan kalau berbeda", () => {
        expect(planTitle("Jakarta", "Bandung", "2027-01-30", "2027-02-02")).toBe("Jakarta–Bandung, 30 Januari–2 Februari");
    });

    it("menulis satu tanggal kalau pulang di hari yang sama", () => {
        expect(planTitle("Jakarta", "Bandung", "2027-02-05", "2027-02-05")).toBe("Jakarta–Bandung, 5 Februari");
    });
});
