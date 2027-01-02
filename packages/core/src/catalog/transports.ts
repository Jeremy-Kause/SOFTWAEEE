// Cari kereta, bus, dan pesawat pada satu tanggal (Docs/API.md, endpoint 4).
import type { Transport } from "@buywaee/contracts";
import { db } from "@buywaee/db";
import { serverNow } from "../clock";
import { countHeldSeats } from "./held-seats";
import { isInTimeWindow, type TimeWindow } from "./time-window";
import { toTransportResults } from "./transport-results";
import { fromLocal } from "./wib";

const DAY_MS = 24 * 60 * 60 * 1000;
const station = { include: { city: true } } as const;

export type TransportSearch = {
    from: string;
    to: string;
    date: string;
    people: number;
    mode?: Transport["mode"];
    timeWindow?: TimeWindow;
};

// excludeDisruptionId: tahanan milik gangguan sendiri tidak mengurangi kursinya
export async function searchTransports(search: TransportSearch, excludeDisruptionId?: string) {
    // Cukup lebar untuk hari itu di WIB sampai WIT; yang tanggal lokalnya berbeda disaring di bawah
    const departAt = {
        gte: fromLocal(search.date, "00:00", 9),
        lt: new Date(fromLocal(search.date, "00:00", 7).getTime() + DAY_MS),
    };
    const rows = await db.transport.findMany({
        where: {
            mode: search.mode,
            origin: { cityId: search.from },
            destination: { cityId: search.to },
            departAt,
        },
        include: { origin: station, destination: station },
    });

    if (!rows.length) return [];

    const now = serverNow(); // jam server, bukan DEMO_NOW
    const changes = await db.repairChange.findMany({
        where: {
            transportId: { in: rows.map((row) => row.id) },
            option: { status: "PROPOSED", expiresAt: { gt: now }, disruptionId: { not: excludeDisruptionId } },
        },
        select: {
            transportId: true,
            option: { select: { disruptionId: true, expiresAt: true } },
            planItem: { select: { quantity: true } },
        },
    });
    const holds = changes.map((change) => ({
        disruptionId: change.option.disruptionId,
        transportId: change.transportId!,
        seats: change.planItem.quantity,
        expiresAt: change.option.expiresAt,
    }));

    const { date, timeWindow } = search;
    return toTransportResults(rows, search.people, countHeldSeats(holds, now)).filter(
        ({ departAt }) => departAt.startsWith(date) && (!timeWindow || isInTimeWindow(departAt, timeWindow)),
    );
}