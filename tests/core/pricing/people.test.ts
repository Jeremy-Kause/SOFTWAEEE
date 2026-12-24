import { countPayingPeople } from "@buywaee/core";
import { describe, expect, it } from "vitest";

describe("countPayingPeople", () => {
    it("menghitung semua orang dewasa dan anak usia 3 tahun ke atas", () => {
        expect(countPayingPeople(2, [8, 5])).toBe(4);
    });

    it("menghitung anak tepat usia 3 tahun", () => {
        expect(countPayingPeople(2, [3])).toBe(3);
    });

    it("tidak menghitung anak di bawah 3 tahun", () => {
        expect(countPayingPeople(2, [2, 0])).toBe(2);
    });
});