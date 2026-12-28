import { toTransportResults } from "@buywaee/core";
import { describe, expect, it } from "vitest";

const train = {
    id: "trn-kn72-20270205",
    mode: "TRAIN" as const,
    operator: "Kereta Nusa",
    code: "KN 72",
    class: "Ekonomi",
    departAt: new Date("2027-02-05T08:00:00+07:00"),
    arriveAt: new Date("2027-02-05T15:00:00+07:00"),
    price: 350_000,
    seatsLeft: 6,
    origin: { name: "Stasiun Pasar Senen" },
    destination: { name: "Stasiun Lempuyangan" },
};
const bus = { ...train, id: "trn-sl72-20270205", mode: "BUS" as const, price: 300_000 };

describe("toTransportResults", () => {
    it("mengurutkan dari termurah dan menghitung total", () => {
        const results = toTransportResults([train, bus], 4, new Map());

        expect(results.map((r) => r.id)).toEqual(["trn-sl72-20270205", "trn-kn72-20270205"]);
        expect(results[1].totalPrice).toBe(1_400_000);
        expect(results[1].departAt).toBe("2027-02-05T08:00:00+07:00");
    });

    it("tetap menampilkan kalau kursinya pas", () => {
        const results = toTransportResults([train], 4, new Map([[train.id, 2]]));

        expect(results[0].seatsLeft).toBe(4);
    });

    it("menyembunyikan kalau kursi yang tidak ditahan kurang", () => {
        expect(toTransportResults([train], 4, new Map([[train.id, 3]]))).toEqual([]);
    });
});