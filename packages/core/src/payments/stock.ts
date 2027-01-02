// Harga katalog terbaru dan pengurangan stok satu pesanan, di dalam transaksi pembayaran (Docs/ERD.md, aturan 7 dan 11).
import type { db } from "@buywaee/db";
import { countHeldSeats } from "../catalog/held-seats";
import { toWib } from "../catalog/wib";
import { serverNow } from "../clock";
import { AppError } from "../errors";
import type { PlanRow } from "../plans/get-plan";

const DAY_MS = 24 * 60 * 60 * 1000;

export type Tx = Parameters<Parameters<typeof db.$transaction>[0]>[0];
type Item = PlanRow["items"][number];

// Check-in 14.00 dan check-out 12.00 jatuh di tanggal yang sama di WIB, WITA, dan WIT, jadi cukup dibaca dalam WIB
function stay({ startAt, endAt }: Pick<Item, "startAt" | "endAt">) {
    const checkIn = new Date(toWib(startAt).slice(0, 10));
    const checkOut = new Date(toWib(endAt).slice(0, 10));
    return { dates: { gte: checkIn, lt: checkOut }, nightCount: (checkOut.getTime() - checkIn.getTime()) / DAY_MS };
}

export async function currentPrice(tx: Tx, item: Item): Promise<number> {
    if (item.transport) return item.transport.price * item.quantity;
    if (item.attraction) return item.attraction.price * item.quantity;

    const nights = await tx.roomNight.findMany({ where: { roomId: item.roomId!, date: stay(item).dates } });
    return nights.reduce((sum, night) => sum + night.price, 0) * item.quantity;
}

async function heldSeats(tx: Tx, transportId: string, excludeDisruptionId?: string): Promise<number> {
    const now = serverNow(); // jam server, bukan DEMO_NOW
    const changes = await tx.repairChange.findMany({
        where: {
            transportId,
            option: {
                status: "PROPOSED",
                expiresAt: { gt: now },
                ...(excludeDisruptionId ? { disruptionId: { not: excludeDisruptionId } } : {}),
            },
        },
        select: {
            option: { select: { disruptionId: true, expiresAt: true } },
            planItem: { select: { quantity: true } },
        },
    });
    const holds = changes.map(({ option, planItem }) => ({ ...option, transportId, seats: planItem.quantity }));
    return countHeldSeats(holds, now).get(transportId) ?? 0;
}

// Tempat wisata tidak punya stok
export async function takeStock(
    tx: Tx,
    item: Pick<Item, "transport" | "room" | "startAt" | "endAt" | "quantity">,
    excludeDisruptionId?: string,
): Promise<void> {
    const { transport, room, quantity } = item;

    if (transport) {
        const { count } = await tx.transport.updateMany({
            where: {
                id: transport.id,
                seatsLeft: { gte: quantity + (await heldSeats(tx, transport.id, excludeDisruptionId)) },
            },
            data: { seatsLeft: { decrement: quantity } },
        });
        if (!count) throw new AppError("NOT_AVAILABLE", `Kursi ${transport.code} sudah habis. Rencanamu belum berubah.`);
    }
    if (room) {
        const { dates, nightCount } = stay(item);
        const { count } = await tx.roomNight.updateMany({
            where: { roomId: room.id, date: dates, roomsLeft: { gte: quantity } },
            data: { roomsLeft: { decrement: quantity } },
        });
        if (count !== nightCount) {
            throw new AppError("NOT_AVAILABLE", `Kamar ${room.hotel.name} sudah habis. Rencanamu belum berubah.`);
        }
    }
}

export async function returnStock(
    tx: Tx,
    item: Pick<Item, "transportId" | "roomId" | "startAt" | "endAt" | "quantity">,
): Promise<void> {
    if (item.transportId) {
        await tx.transport.updateMany({
            where: { id: item.transportId },
            data: { seatsLeft: { increment: item.quantity } },
        });
    }
    if (item.roomId) {
        await tx.roomNight.updateMany({
            where: { roomId: item.roomId, date: stay(item).dates },
            data: { roomsLeft: { increment: item.quantity } },
        });
    }
}
