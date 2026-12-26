import { pickCheapestBundle } from "@buywaee/core";
import { describe, expect, it } from "vitest";

const trip = (id: string, departAt: string, arriveAt: string, totalPrice: number) => ({
    id,
    mode: "TRAIN" as const,
    operator: "Kereta Nusa",
    code: id,
    class: "Ekonomi",
    from: "A",
    to: "B",
    departAt: `${departAt}:00+07:00`,
    arriveAt: `${arriveAt}:00+07:00`,
    price: totalPrice / 2,
    totalPrice,
    seatsLeft: 10,
});
const attraction = (id: string, price: number, closedDays: number[] = []) => ({
    id,
    name: id,
    description: "",
    openTime: "09:00",
    closeTime: "17:00",
    price,
    closedDays,
});
const room = {
    roomId: "room-a",
    hotel: "Hotel A",
    room: "Family Room",
    area: "Pusat",
    stars: 3,
    facilities: [],
    checkInTime: "14:00",
    checkOutTime: "12:00",
    roomsNeeded: 1,
    roomsLeft: 3,
    totalPrice: 500_000,
};
// Jumat 5 sampai Minggu 7 Februari 2027
const options = {
    outbounds: [trip("pergi", "2027-02-05T08:00", "2027-02-05T15:00", 200_000)],
    inbounds: [trip("pulang", "2027-02-07T16:00", "2027-02-07T23:00", 200_000)],
    room,
    attractions: [attraction("taman", 50_000)],
    startDate: "2027-02-05",
    endDate: "2027-02-07",
    people: 2,
};

describe("pickCheapestBundle", () => {
    it("menjumlahkan harga semua pesanan", () => {
        expect(pickCheapestBundle(options)?.total).toBe(1_000_000);
    });

    it("memilih tanggal wisata paling awal kalau totalnya sama", () => {
        expect(pickCheapestBundle(options)?.visitDate).toBe("2027-02-06");
    });

    it("melewati hari tutup", () => {
        const closedSaturday = { ...options, attractions: [attraction("taman", 50_000, [6])] };

        expect(pickCheapestBundle(closedSaturday)?.visitDate).toBe("2027-02-07");
    });

    it("melewati keberangkatan termurah yang jadwalnya bentrok", () => {
        const late = trip("malam", "2027-02-05T20:00", "2027-02-06T05:00", 100_000);

        expect(pickCheapestBundle({ ...options, outbounds: [late, ...options.outbounds] })?.outbound.id).toBe("pergi");
    });

    it("memberi hasil yang sama walaupun urutan datanya berbeda", () => {
        const outbounds = [...options.outbounds, trip("pergi-b", "2027-02-05T08:00", "2027-02-05T15:00", 200_000)];
        const attractions = [attraction("taman", 50_000), attraction("museum", 50_000)];

        const first = pickCheapestBundle({ ...options, outbounds, attractions });
        const second = pickCheapestBundle({
            ...options,
            outbounds: [...outbounds].reverse(),
            attractions: [...attractions].reverse(),
        });

        expect(first?.attraction.id).toBe("museum");
        expect(second).toEqual(first);
    });

    it("mengembalikan null kalau tidak ada kombinasi yang cocok", () => {
        expect(pickCheapestBundle({ ...options, attractions: [attraction("taman", 50_000, [0, 6])] })).toBeNull();
    });
});
