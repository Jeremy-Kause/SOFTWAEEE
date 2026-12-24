import { listCities, searchTransports } from "@buywaee/core";
import { db } from "@buywaee/db";
import { describe, expect, it, vi } from "vitest";

vi.mock("@buywaee/db", () => ({
    db: {
        city: { findMany: vi.fn() },
        transport: { findMany: vi.fn() },
        repairChange: { findMany: vi.fn() },
    },
}));

describe("listCities", () => {
    it("mengembalikan daftar kota dari database", async () => {
        const cities = [{ id: "jakarta", name: "Jakarta" }];
        vi.mocked(db.city.findMany).mockResolvedValue(cities as never);

        expect(await listCities()).toEqual(cities);
    });
});

describe("searchTransports", () => {
    it("mencari satu hari penuh menurut WIB", async () => {
        vi.mocked(db.transport.findMany).mockResolvedValue([] as never);
        vi.mocked(db.repairChange.findMany).mockResolvedValue([] as never);

        await searchTransports({ from: "jakarta", to: "yogyakarta", date: "2027-02-05", people: 4 });

        expect(vi.mocked(db.transport.findMany).mock.calls[0][0]?.where).toMatchObject({
            origin: { cityId: "jakarta" },
            destination: { cityId: "yogyakarta" },
            departAt: { gte: new Date("2027-02-04T17:00:00Z"), lt: new Date("2027-02-05T17:00:00Z") },
        });
    });
});