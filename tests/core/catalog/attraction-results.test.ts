import { toAttractionResults } from "@buywaee/core";
import { describe, expect, it } from "vitest";

const keraton = {
    id: "atr-keraton-yogyakarta",
    name: "Keraton Yogyakarta",
    description: "Istana sultan.",
    openTime: "08:30",
    closeTime: "14:30",
    price: 125_000,
    closedDays: [1],
};
const tamanSari = { ...keraton, id: "atr-taman-sari", name: "Taman Sari", price: 100_000, closedDays: [] };

describe("toAttractionResults", () => {
    it("mengurutkan dari termurah dan menghitung total", () => {
        const results = toAttractionResults([keraton, tamanSari], "2027-02-06", 4);

        expect(results.map((r) => r.id)).toEqual(["atr-taman-sari", "atr-keraton-yogyakarta"]);
        expect(results[0].totalPrice).toBe(400_000);
    });

    it("menyembunyikan tempat yang tutup di hari itu", () => {
        const monday = "2027-02-08";

        expect(toAttractionResults([keraton, tamanSari], monday, 4).map((r) => r.id)).toEqual(["atr-taman-sari"]);
    });

    it("mengenali hari Minggu sebagai 0", () => {
        const closedSunday = { ...keraton, closedDays: [0] };

        expect(toAttractionResults([closedSunday], "2027-02-07", 4)).toEqual([]);
    });
});