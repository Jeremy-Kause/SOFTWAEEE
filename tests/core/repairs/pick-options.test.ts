import { pickOptions, type RepairCandidate } from "@buywaee/core";
import { describe, expect, it } from "vitest";

const train = { mode: "TRAIN", class: "Ekonomi" } as const;
const change = {
    planItemId: "i1",
    action: "REPLACE",
    transportId: "t1",
    startAt: new Date(0),
    endAt: new Date(0),
    newPrice: 0,
    fee: 0,
} as const;

function candidate(priceDiff: number, changeCount: number, arriveAt: string, trip: object = { mode: "BUS", class: "Eksekutif" }) {
    return {
        trip: { ...train, ...trip, transportId: "t1", price: 0, departAt: new Date(0), arriveAt: new Date(`${arriveAt}:00+07:00`) },
        changes: Array(changeCount).fill(change),
        priceDiff,
        clashes: [],
        notes: [],
    } satisfies RepairCandidate;
}
const summary = (candidates: RepairCandidate[]) =>
    pickOptions(candidates, train).map(({ label, isRecommended, candidate: { priceDiff } }) => [label, priceDiff, isRecommended]);

describe("pickOptions", () => {
    it("merekomendasikan yang paling sedikit berubah tanpa biaya tambah, walaupun bukan yang termurah", () => {
        const cheapest = candidate(-200_000, 3, "2027-02-06T20:00");
        const fastest = candidate(0, 1, "2027-02-05T14:00");

        expect(summary([cheapest, fastest])).toEqual([
            ["CHEAPEST", -200_000, false],
            ["FASTEST", 0, true],
        ]);
    });

    it("merekomendasikan yang termurah kalau perubahannya seimbang", () => {
        const options = [candidate(0, 1, "2027-02-05T14:00"), candidate(-100_000, 1, "2027-02-05T20:00")];

        expect(summary(options)).toEqual([
            ["CHEAPEST", -100_000, true],
            ["FASTEST", 0, false],
        ]);
    });

    it("merekomendasikan yang termurah kalau semuanya menambah biaya", () => {
        const options = [candidate(500_000, 1, "2027-02-05T14:00"), candidate(100_000, 3, "2027-02-06T20:00")];

        expect(summary(options)[0]).toEqual(["CHEAPEST", 100_000, true]);
    });

    it("COMFORTABLE memilih yang sekelas dan tidak tiba malam", () => {
        const options = [
            candidate(-200_000, 1, "2027-02-05T14:00"),
            candidate(0, 1, "2027-02-05T18:00", train),
            candidate(250_000, 3, "2027-02-06T15:00", train),
        ];

        expect(summary(options)).toEqual([
            ["CHEAPEST", -200_000, true],
            ["COMFORTABLE", 250_000, false],
        ]);
    });

    it("melewati yang jadwalnya bentrok, dan kosong kalau tidak ada yang layak", () => {
        const clash = { ...candidate(-1, 1, "2027-02-05T14:00"), clashes: [{ code: "VISIT_TOO_SOON" as const, message: "" }] };

        expect(summary([clash])).toEqual([]);
    });
});
