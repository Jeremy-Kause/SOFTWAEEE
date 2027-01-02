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
    via: ["Cirebon", "Purwokerto"],
    facilities: ["AC"],
    origin: { name: "Stasiun Pasar Senen", city: { utcOffset: 7 } },
    destination: { name: "Stasiun Lempuyangan", city: { utcOffset: 7 } },
};
const bus = { ...train, id: "trn-sl72-20270205", mode: "BUS" as const, price: 300_000 };

describe("toTransportResults", () => {
    it("mengurutkan dari termurah dan menghitung total", () => {
        const results = toTransportResults([train, bus], 4, new Map());

        expect(results.map((r) => r.id)).toEqual(["trn-sl72-20270205", "trn-kn72-20270205"]);
        expect(results[1].totalPrice).toBe(1_400_000);
        expect(results[1].departAt).toBe("2027-02-05T08:00:00+07:00");
    });

    it("menulis jam berangkat dan tiba menurut zona kota masing-masing", () => {
        const toJayapura = { ...train, destination: { name: "Bandara Sentani", city: { utcOffset: 9 } } };

        const [result] = toTransportResults([toJayapura], 1, new Map());

        expect(result).toMatchObject({
            departAt: "2027-02-05T08:00:00+07:00",
            arriveAt: "2027-02-05T17:00:00+09:00",
            via: ["Cirebon", "Purwokerto"],
        });
    });

    it("tetap menampilkan kalau kursinya pas", () => {
        const results = toTransportResults([train], 4, new Map([[train.id, 2]]));

        expect(results[0].seatsLeft).toBe(4);
    });

    it("menyembunyikan kalau kursi yang tidak ditahan kurang", () => {
        expect(toTransportResults([train], 4, new Map([[train.id, 3]]))).toEqual([]);
    });
});