import { countHeldSeats } from "@buywaee/core";
import { describe, expect, it } from "vitest";

const now = new Date("2027-02-05T06:00:00+07:00");
const later = new Date("2027-02-05T06:15:00+07:00");
const hold = { disruptionId: "d1", transportId: "t1", seats: 4, expiresAt: later };

describe("countHeldSeats", () => {
    it("menghitung satu gangguan sekali walau muncul di beberapa pilihan", () => {
        expect(countHeldSeats([hold, hold], now).get("t1")).toBe(4);
    });

    it("menjumlahkan gangguan yang berbeda", () => {
        const other = { ...hold, disruptionId: "d2", seats: 2 };

        expect(countHeldSeats([hold, other], now).get("t1")).toBe(6);
    });

    it("tidak menghitung tahanan yang habis tepat sekarang", () => {
        expect(countHeldSeats([{ ...hold, expiresAt: now }], now).get("t1")).toBeUndefined();
    });
});