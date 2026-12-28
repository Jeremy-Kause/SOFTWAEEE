import { countRooms } from "@buywaee/core";
import { describe, expect, it } from "vitest";

describe("countRooms", () => {
    it("cukup 1 kamar kalau pas dengan kapasitas", () => {
        expect(countRooms(4, 4)).toBe(1);
    });

    it("menambah kamar kalau lebih 1 orang", () => {
        expect(countRooms(5, 4)).toBe(2);
    });

    it("membulatkan ke atas untuk kamar berdua", () => {
        expect(countRooms(3, 2)).toBe(2);
    });
});