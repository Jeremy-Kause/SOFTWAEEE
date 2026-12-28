import { buildCandidate, type RepairContext, type RepairItem, type RepairTrip } from "@buywaee/core";
import { describe, expect, it } from "vitest";

const wib = (value: string) => new Date(`${value}:00+07:00`);

const hotel: RepairItem = {
    id: "i2",
    type: "HOTEL",
    price: 1_500_000,
    startAt: wib("2027-02-05T14:00"),
    endAt: wib("2027-02-07T12:00"),
    isAffected: true,
    hotel: { checkInTime: "14:00", changeFee: 250_000 },
};
const visit: RepairItem = {
    id: "i3",
    type: "ATTRACTION",
    price: 400_000,
    startAt: wib("2027-02-06T09:00"),
    endAt: wib("2027-02-06T11:00"),
    isAffected: true,
    attraction: { name: "Taman Sari", openTime: "09:00", closeTime: "15:00", closedDays: [] },
};
const inbound: RepairItem = {
    id: "i4",
    type: "TRANSPORT",
    price: 1_400_000,
    startAt: wib("2027-02-07T16:00"),
    endAt: wib("2027-02-07T23:00"),
    isAffected: false,
};
const context = (...others: RepairItem[]): RepairContext => ({
    source: { id: "i1", price: 1_400_000 },
    isOutbound: true,
    others,
    endDate: "2027-02-07",
});
const trip = (departAt: string, arriveAt: string): RepairTrip => ({
    transportId: "t1",
    mode: "TRAIN",
    class: "Ekonomi",
    departAt: wib(departAt),
    arriveAt: wib(arriveAt),
    price: 1_400_000,
});
const saturday = trip("2027-02-06T08:00", "2027-02-06T15:00");
const codes = (...args: Parameters<typeof buildCandidate>) => buildCandidate(...args).clashes.map(({ code }) => code);

describe("buildCandidate", () => {
    it("tiba pukul 23.59 tidak mengubah hotel, tiba 00.00 memindahkan check-in", () => {
        const changed = (arriveAt: string) =>
            buildCandidate(context(hotel), trip("2027-02-05T18:00", arriveAt)).changes.map((change) => change.planItemId);

        expect(changed("2027-02-05T23:59")).toEqual(["i1"]);
        expect(changed("2027-02-06T00:00")).toEqual(["i1", "i2"]);
    });

    it("tidak memindahkan pesanan yang tidak terdampak, tetapi melaporkan bentroknya", () => {
        const others = [{ ...hotel, isAffected: false }, { ...visit, isAffected: false }, inbound];
        const candidate = buildCandidate(context(...others), saturday);

        expect(candidate.changes.map((change) => change.planItemId)).toEqual(["i1"]);
        expect(candidate.clashes.map(({ code }) => code)).toEqual(["ARRIVES_AFTER_CHECK_IN", "VISIT_TOO_SOON"]);
    });

    it("bentrok kalau tiba di tanggal check-out", () => {
        expect(codes(context(hotel), trip("2027-02-07T08:00", "2027-02-07T11:00"))).toEqual(["ARRIVES_AFTER_CHECK_IN"]);
    });

    it("bentrok kalau wisata tutup di satu-satunya hari yang tersisa", () => {
        const closedSunday = { ...visit, attraction: { ...visit.attraction!, closedDays: [0] } };

        expect(codes(context(hotel, closedSunday, inbound), saturday)).toEqual(["VISIT_TOO_SOON"]);
    });

    it("tidak memindahkan dua wisata ke hari yang sama", () => {
        const second = { ...visit, id: "i5" };
        const { changes, clashes } = buildCandidate(context(hotel, visit, second, inbound), saturday);

        expect(changes.map((change) => change.planItemId)).toEqual(["i1", "i2", "i3"]);
        expect(clashes.map(({ code }) => code)).toEqual(["VISIT_TOO_SOON"]);
    });
});
