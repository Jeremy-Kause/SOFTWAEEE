import { fromLocal, fromWib, offsetOf, toLocal, toWib, zoneName } from "@buywaee/core";
import { describe, expect, it } from "vitest";

describe("toWib", () => {
    it("menulis waktu UTC sebagai WIB", () => {
        expect(toWib(new Date("2027-02-05T01:00:00Z"))).toBe("2027-02-05T08:00:00+07:00");
    });

    it("pindah tanggal kalau lewat tengah malam di WIB", () => {
        expect(toWib(new Date("2027-02-05T18:30:00Z"))).toBe("2027-02-06T01:30:00+07:00");
    });
});

describe("toLocal", () => {
    it.each([
        [7, "2027-02-05T22:30:00+07:00", "WIB"],
        [8, "2027-02-05T23:30:00+08:00", "WITA"],
        [9, "2027-02-06T00:30:00+09:00", "WIT"],
    ])("menulis jam lokal untuk UTC+%i", (utcOffset, text, zone) => {
        expect(toLocal(new Date("2027-02-05T15:30:00Z"), utcOffset)).toBe(text);
        expect(offsetOf(text)).toBe(utcOffset);
        expect(zoneName(utcOffset)).toBe(zone);
        expect(fromLocal(text.slice(0, 10), text.slice(11, 16), utcOffset)).toEqual(new Date("2027-02-05T15:30:00Z"));
    });
});

describe("fromWib", () => {
    it("membaca tanggal dan jam WIB", () => {
        expect(fromWib("2027-02-05", "06:30")).toEqual(new Date("2027-02-04T23:30:00Z"));
    });
});
