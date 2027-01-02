// Ubah baris kamar menjadi hasil pencarian: tersedia setiap malam, termurah dulu.
import type { Room } from "@buywaee/contracts";
import { countRooms } from "../pricing/rooms";

export type RoomRow = {
    id: string;
    name: string;
    capacity: number;
    hotel: {
        name: string;
        type: string;
        area: string;
        stars: number;
        rating: number | null;
        description: string;
        facilities: string[];
        checkInTime: string;
        checkOutTime: string;
    };
    nights: { price: number; roomsLeft: number }[];
};

export function toRoomResults(rows: RoomRow[], nightCount: number, people: number): Room[] {
    return rows
        .filter((row) => row.nights.length === nightCount)
        .map((row) => {
            const roomsNeeded = countRooms(people, row.capacity);
            return {
                roomId: row.id,
                hotel: row.hotel.name,
                type: row.hotel.type,
                room: row.name,
                area: row.hotel.area,
                stars: row.hotel.stars,
                rating: row.hotel.rating,
                description: row.hotel.description,
                facilities: row.hotel.facilities,
                checkInTime: row.hotel.checkInTime,
                checkOutTime: row.hotel.checkOutTime,
                roomsNeeded,
                roomsLeft: Math.min(...row.nights.map((night) => night.roomsLeft)),
                totalPrice: row.nights.reduce((sum, night) => sum + night.price, 0) * roomsNeeded,
            };
        })
        .filter((room) => room.roomsLeft >= room.roomsNeeded)
        .sort((a, b) => a.totalPrice - b.totalPrice || a.roomId.localeCompare(b.roomId));
}