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
    it("mencari satu hari penuh menurut jam lokal kota asal", async () => {
        const fromMakassar = (departAt: string) => ({
            id: departAt,
            departAt: new Date(`${departAt}:00+08:00`),
            arriveAt: new Date(`${departAt}:00+07:00`),
            price: 1,
            seatsLeft: 9,
            origin: { name: "A", city: { utcOffset: 8 } },
            destination: { name: "B", city: { utcOffset: 7 } },
        });
        const times = ["2027-02-04T23:59", "2027-02-05T00:00", "2027-02-05T23:59", "2027-02-06T00:00"];
        vi.mocked(db.transport.findMany).mockResolvedValue(times.map(fromMakassar) as never);
        vi.mocked(db.repairChange.findMany).mockResolvedValue([] as never);

        const results = await searchTransports({ from: "makassar", to: "jakarta", date: "2027-02-05", people: 4 });

        expect(results.map(({ id }) => id)).toEqual(["2027-02-05T00:00", "2027-02-05T23:59"]);
        // Dari tengah malam WIT sampai tengah malam WIB berikutnya, supaya ketiga zona terambil
        expect(vi.mocked(db.transport.findMany).mock.calls[0][0]?.where).toMatchObject({
            origin: { cityId: "makassar" },
            destination: { cityId: "jakarta" },
            departAt: { gte: new Date("2027-02-04T15:00:00Z"), lt: new Date("2027-02-05T17:00:00Z") },
        });
    });

    it("mengurangi kursi yang ditahan pilihan perbaikan gangguan lain", async () => {
        const train = {
            id: "trn-kn72-20270205",
            departAt: new Date("2027-02-05T08:00:00+07:00"),
            arriveAt: new Date("2027-02-05T15:00:00+07:00"),
            price: 350_000,
            seatsLeft: 6,
            origin: { name: "Stasiun Pasar Senen", city: { utcOffset: 7 } },
            destination: { name: "Stasiun Lempuyangan", city: { utcOffset: 7 } },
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
