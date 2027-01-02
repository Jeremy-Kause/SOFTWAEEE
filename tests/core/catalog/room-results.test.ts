import { toRoomResults } from "@buywaee/core";
import { describe, expect, it } from "vitest";

const family = {
    id: "room-griya-family",
    name: "Family Room",
    capacity: 4,
    hotel: {
        name: "Griya Malioboro",
        type: "Hotel",
        area: "Malioboro",
        stars: 3,
        rating: 4.4,
        description: "Dekat Malioboro.",
        facilities: ["Wi-Fi", "Sarapan"],
        checkInTime: "14:00",
        checkOutTime: "12:00",
    },
    nights: [
        { price: 750_000, roomsLeft: 5 },
        { price: 750_000, roomsLeft: 3 },
    ],
};

describe("toRoomResults", () => {
    it("menjumlahkan harga semua malam dan memakai sisa kamar paling sedikit", () => {
        const [room] = toRoomResults([family], 2, 4);

        expect(room).toMatchObject({ roomsNeeded: 1, roomsLeft: 3, totalPrice: 1_500_000 });
    });

    it("memberi 2 kamar untuk keluarga 5 orang", () => {
        const [room] = toRoomResults([family], 2, 5);

        expect(room).toMatchObject({ roomsNeeded: 2, totalPrice: 3_000_000 });
    });

    it("menyembunyikan kamar kalau satu malam penuh", () => {
        const full = { ...family, nights: [family.nights[0], { price: 750_000, roomsLeft: 0 }] };

        expect(toRoomResults([full], 2, 4)).toEqual([]);
    });

    it("menyembunyikan kamar kalau data satu malam tidak ada", () => {
        const missing = { ...family, nights: [family.nights[0]] };

        expect(toRoomResults([missing], 2, 4)).toEqual([]);
    });

    it("mengurutkan kamar dari total termurah", () => {
        const cheap = { ...family, id: "room-murah", nights: [{ price: 400_000, roomsLeft: 2 }, { price: 400_000, roomsLeft: 2 }] };

        expect(toRoomResults([family, cheap], 2, 4).map((room) => room.roomId)).toEqual(["room-murah", "room-griya-family"]);
    });
});
