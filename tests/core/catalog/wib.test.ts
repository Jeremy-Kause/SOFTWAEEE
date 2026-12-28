import { fromWib, toWib } from "@buywaee/core";
import { describe, expect, it } from "vitest";

describe("toWib", () => {
    it("menulis waktu UTC sebagai WIB", () => {
        expect(toWib(new Date("2027-02-05T01:00:00Z"))).toBe("2027-02-05T08:00:00+07:00");
    });

    it("pindah tanggal kalau lewat tengah malam di WIB", () => {
        expect(toWib(new Date("2027-02-05T18:30:00Z"))).toBe("2027-02-06T01:30:00+07:00");
    });
});

describe("fromWib", () => {
    it("membaca tanggal dan jam WIB", () => {
        expect(fromWib("2027-02-05", "06:30")).toEqual(new Date("2027-02-04T23:30:00Z"));
    });
});
