// Cari kereta, bus, dan pesawat pada satu tanggal (Docs/API.md, endpoint 4).
import type { Transport } from "@buywaee/contracts";
import { db } from "@buywaee/db";
import { countHeldSeats } from "./held-seats";
import { toTransportResults } from "./transport-results";
import { fromWib } from "./wib";

const DAY_MS = 24 * 60 * 60 * 1000;

export type TransportSearch = {
    from: string;
    to: string;
    date: string;
    people: number;
    mode?: Transport["mode"];
};

// excludeDisruptionId: tahanan milik gangguan sendiri tidak mengurangi kursinya
export async function searchTransports(search: TransportSearch, excludeDisruptionId?: string) {
    const start = fromWib(search.date, "00:00");
    const rows = await db.transport.findMany({
        where: {
            mode: search.mode,
            origin: { cityId: search.from },
            destination: { cityId: search.to },
            departAt: { gte: start, lt: new Date(start.getTime() + DAY_MS) },
        },
        include: { origin: true, destination: true },
    });

    const now = new Date(); // jam server, bukan DEMO_NOW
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

    return toTransportResults(rows, search.people, countHeldSeats(holds, now));
}