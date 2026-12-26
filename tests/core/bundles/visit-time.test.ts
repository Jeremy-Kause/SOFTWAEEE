import { visitTime } from "@buywaee/core";
import { describe, expect, it } from "vitest";

describe("visitTime", () => {
    it("mulai pukul 09.00 WIB selama 2 jam kalau sudah buka", () => {
        expect(visitTime("2027-02-06", "08:00")).toEqual({
            startAt: new Date("2027-02-06T09:00:00+07:00"),
            endAt: new Date("2027-02-06T11:00:00+07:00"),
        });
    });

    it("mulai saat buka kalau bukanya lebih siang dari 09.00", () => {
        expect(visitTime("2027-02-06", "10:30")).toEqual({
            startAt: new Date("2027-02-06T10:30:00+07:00"),
            endAt: new Date("2027-02-06T12:30:00+07:00"),
        });
    });
});
