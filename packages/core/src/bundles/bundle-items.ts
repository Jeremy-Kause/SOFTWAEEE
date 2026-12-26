// Ubah bundle terpilih menjadi pesanan rencana, semuanya bergantung pada transportasi pergi (Docs/ERD.md, plan_items).
import { randomUUID } from "node:crypto";
import type { PlanItem, Transport } from "@buywaee/contracts";
import { fromWib, toWib } from "../catalog/wib";
import type { Bundle } from "./cheapest-bundle";
import { visitTime } from "./visit-time";

export type BundleTrip = { fromName: string; toName: string; startDate: string; endDate: string; people: number };

export function toBundleItems(bundle: Bundle, trip: BundleTrip): PlanItem[] {
    const { outbound, inbound, room, attraction, visitDate } = bundle;
    const { fromName, toName, startDate, endDate, people } = trip;
    const outboundId = randomUUID();
    const visit = visitTime(visitDate, attraction.openTime);

    const base = { status: "ACTIVE" as const, statusReason: null, bookingCode: null };
    const dependent = () => ({ ...base, id: randomUUID(), dependsOnItemId: outboundId });
    const transportItem = (transport: Transport, route: string) => ({
        type: "TRANSPORT" as const,
        refId: transport.id,
        title: `${transport.code} ${route}`,
        startAt: transport.departAt,
        endAt: transport.arriveAt,
        quantity: people,
        price: transport.totalPrice,
    });

    return [
        { ...base, id: outboundId, dependsOnItemId: null, ...transportItem(outbound, `${fromName}–${toName}`) },
        {
            ...dependent(),
            type: "HOTEL",
            refId: room.roomId,
            title: `${room.hotel}, ${room.room}`,
            startAt: toWib(fromWib(startDate, room.checkInTime)),
            endAt: toWib(fromWib(endDate, room.checkOutTime)),
            quantity: room.roomsNeeded,
            price: room.totalPrice,
        },
        {
            ...dependent(),
            type: "ATTRACTION",
            refId: attraction.id,
            title: attraction.name,
            startAt: toWib(visit.startAt),
            endAt: toWib(visit.endAt),
            quantity: people,
            price: attraction.price * people,
        },
        { ...dependent(), ...transportItem(inbound, `${toName}–${fromName}`) },
    ];
}
