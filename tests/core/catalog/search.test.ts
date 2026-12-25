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

    it("mengurangi kursi yang ditahan pilihan perbaikan gangguan lain", async () => {
        const train = {
            id: "trn-kn72-20270205",
            departAt: new Date("2027-02-05T08:00:00+07:00"),
            arriveAt: new Date("2027-02-05T15:00:00+07:00"),
            price: 350_000,
            seatsLeft: 6,
            origin: { name: "Stasiun Pasar Senen" },
            destination: { name: "Stasiun Lempuyangan" },
        };
        const hold = {
            transportId: train.id,
            option: { disruptionId: "d1", expiresAt: new Date(Date.now() + 60_000) },
            planItem: { quantity: 4 },
        };
        vi.mocked(db.transport.findMany).mockResolvedValue([train] as never);
        vi.mocked(db.repairChange.findMany).mockResolvedValue([hold] as never);
        const search = { from: "jakarta", to: "yogyakarta", date: "2027-02-05" };

        expect(await searchTransports({ ...search, people: 2 }, "d2")).toMatchObject([{ id: train.id, seatsLeft: 2 }]);
        expect(await searchTransports({ ...search, people: 3 }, "d2")).toEqual([]);
        expect(vi.mocked(db.repairChange.findMany).mock.lastCall?.[0]?.where).toMatchObject({
            transportId: { in: [train.id] },
            option: { status: "PROPOSED", disruptionId: { not: "d2" } },
        });
    });
});
