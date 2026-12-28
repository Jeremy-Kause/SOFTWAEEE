import { searchAttractions } from "@buywaee/core";
import { db } from "@buywaee/db";
import { describe, expect, it, vi } from "vitest";

vi.mock("@buywaee/db", () => ({ db: { attraction: { findMany: vi.fn() } } }));

describe("searchAttractions", () => {
    it("mencari tempat wisata di kota yang diminta", async () => {
        vi.mocked(db.attraction.findMany).mockResolvedValue([] as never);

        await searchAttractions({ city: "yogyakarta", date: "2027-02-06", people: 4 });

        expect(db.attraction.findMany).toHaveBeenCalledWith({ where: { cityId: "yogyakarta" } });
    });
});