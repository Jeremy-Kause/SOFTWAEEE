import type { Transport } from "@buywaee/contracts";
import { pickCheapestBundle } from "@buywaee/core";
import { describe, expect, it } from "vitest";

const trip = (id: string, departAt: string, arriveAt: string, totalPrice: number): Transport => ({
    id,
    mode: "TRAIN" as const,
    operator: "Kereta Nusa",
    code: id,
    class: "Ekonomi",
    from: "A",
    to: "B",
    via: [],
    facilities: [],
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
    type: "Hotel",
    room: "Family Room",
    area: "Pusat",
    stars: 3,
    rating: 4,
    description: "",
    facilities: [],
    checkInTime: "14:00",
    checkOutTime: "12:00",
    roomsNeeded: 1,
    roomsLeft: 3,
    totalPrice: 500_000,
};
// Jumat 5 sampai Minggu 7 Februari 2027
const outbound = trip("pergi", "2027-02-05T08:00", "2027-02-05T15:00", 200_000);
const inbound = trip("pulang", "2027-02-07T16:00", "2027-02-07T23:00", 200_000);
const taman = attraction("taman", 50_000);
const stay = { checkIn: "2027-02-05", checkOut: "2027-02-07", room };
const pick = ({ outbounds = [outbound], attractions = [taman] } = {}) =>
    pickCheapestBundle([{ transports: outbounds, stay: { ...stay, attractions } }, { transports: [inbound] }], 2);

describe("pickCheapestBundle", () => {
    it("menjumlahkan harga semua pesanan", () => {
        expect(pick()?.total).toBe(1_000_000);
    });

    it("memilih tanggal wisata paling awal kalau totalnya sama", () => {
        expect(pick()?.legs[0].visit?.date).toBe("2027-02-06");
    });

    it("melewati hari tutup", () => {
        const bundle = pick({ attractions: [attraction("taman", 50_000, [6])] });

        expect(bundle?.legs[0].visit?.date).toBe("2027-02-07");
    });

    it("melewati keberangkatan termurah yang jadwalnya bentrok", () => {
        const late = trip("malam", "2027-02-05T20:00", "2027-02-06T05:00", 100_000);

        expect(pick({ outbounds: [late, outbound] })?.legs[0].transport.id).toBe("pergi");
    });

    it("memberi hasil yang sama walaupun urutan datanya berbeda", () => {
        const outbounds = [outbound, trip("pergi-b", "2027-02-05T08:00", "2027-02-05T15:00", 200_000)];
        const attractions = [taman, attraction("museum", 50_000)];

        const first = pick({ outbounds, attractions });
        const second = pick({ outbounds: [...outbounds].reverse(), attractions: [...attractions].reverse() });

        expect(first?.legs[0].visit?.attraction.id).toBe("museum");
        expect(second).toEqual(first);
    });

    it("mengembalikan null kalau tidak ada kombinasi yang cocok", () => {
        expect(pick({ attractions: [attraction("taman", 50_000, [0, 6])] })).toBeNull();
    });

    it("tidak memasukkan wisata kalau tidak ada pilihannya", () => {
        const bundle = pick({ attractions: [] });

        expect(bundle?.legs[0].visit).toBeUndefined();
        expect(bundle?.total).toBe(900_000);
    });

    describe("beberapa kota", () => {
        const transit = { transports: [trip("a-b", "2027-02-05T07:00", "2027-02-05T09:00", 100_000)] };
        const next = (id: string, departAt: string, price: number) => trip(id, departAt, "2027-02-05T15:00", price);

        it("menyambung transit kalau jedanya tepat 60 menit, bukan 59", () => {
            const connections = [next("mepet", "2027-02-05T09:59", 10_000), next("pas", "2027-02-05T10:00", 50_000)];
            const legs = [transit, { transports: connections, stay: { ...stay, attractions: [] } }, { transports: [inbound] }];

            const bundle = pickCheapestBundle(legs, 2);

            expect(bundle?.legs.map(({ transport }) => transport.id)).toEqual(["a-b", "pas", "pulang"]);
            expect(bundle?.legs.map((leg) => leg.stay?.room.roomId)).toEqual([undefined, "room-a", undefined]);
            expect(bundle?.total).toBe(850_000);
        });

        it("memilih ruas pertama yang lebih mahal kalau itu satu-satunya yang menyambung", () => {
            const first = [
                trip("murah-tapi-siang", "2027-02-05T11:00", "2027-02-05T13:00", 50_000),
                ...transit.transports,
            ];
            const legs = [
                { transports: first },
                { transports: [next("siang", "2027-02-05T12:00", 50_000)], stay: { ...stay, attractions: [] } },
                { transports: [inbound] },
            ];

            expect(pickCheapestBundle(legs, 2)?.legs[0].transport.id).toBe("a-b");
        });
    });
});
