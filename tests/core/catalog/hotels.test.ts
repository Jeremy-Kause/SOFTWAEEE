import { searchHotels } from "@buywaee/core";
import { db } from "@buywaee/db";
import { describe, expect, it, vi } from "vitest";

vi.mock("@buywaee/db", () => ({ db: { room: { findMany: vi.fn() } } }));

describe("searchHotels", () => {
    it("mengambil malam dari check-in sampai sebelum check-out", async () => {
        vi.mocked(db.room.findMany).mockResolvedValue([] as never);

        await searchHotels({ city: "yogyakarta", checkIn: "2027-02-05", checkOut: "2027-02-07", people: 4 });

        expect(vi.mocked(db.room.findMany).mock.calls[0][0]).toMatchObject({
            where: { hotel: { cityId: "yogyakarta" } },
            include: { nights: { where: { date: { gte: new Date("2027-02-05"), lt: new Date("2027-02-07") } } } },
        });
    });
});