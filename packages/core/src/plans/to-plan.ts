// Ubah rencana dari database menjadi bentuk Plan di API (Docs/API.md, "Bentuk Plan").
import type { Plan, PlanItem } from "@buywaee/contracts";
import { toWib } from "../catalog/wib";
import { planTotal } from "../pricing/totals";
import { toRepairOptions } from "../repairs/repair-options";
import type { PlanRow } from "./get-plan";

// Tepat satu dari transport, room, dan attraction yang terisi (CHECK plan_items_ref_check di migrasi)
function describeItem({ transport, room, attraction }: PlanRow["items"][number]): Pick<PlanItem, "refId" | "title"> {
    if (transport) {
        const { id, code, origin, destination } = transport;
        return { refId: id, title: `${code} ${origin.city.name}–${destination.city.name}` };
    }
    if (room) return { refId: room.id, title: `${room.hotel.name}, ${room.name}` };
    return { refId: attraction!.id, title: attraction!.name };
}

export function toPlan(row: PlanRow): Plan {
    const total = planTotal(row.items);
    const disruption = row.items.flatMap((item) => item.disruptions.map((open) => ({ ...open, itemId: item.id })))[0];

    return {
        id: row.id,
        title: row.title,
        status: row.status,
        from: row.originCity.name,
        to: row.destinationCity.name,
        startDate: toWib(row.startDate).slice(0, 10),
        endDate: toWib(row.endDate).slice(0, 10),
        adults: row.adults,
        childAges: row.childAges,
        budget: row.budget,
        total,
        summary: row.summary,
        items: row.items.map((item) => ({
            id: item.id,
            type: item.type,
            ...describeItem(item),
            startAt: toWib(item.startAt),
            endAt: toWib(item.endAt),
            quantity: item.quantity,
            price: item.price,
            status: item.status,
            statusReason: item.statusReason,
            dependsOnItemId: item.dependsOnItemId,
            bookingCode: item.bookingCode,
        })),
        passengers: row.passengers.map(({ fullName, age }) => ({ fullName, age })),
        disruption: disruption
            ? {
                  id: disruption.id,
                  itemId: disruption.itemId,
                  type: disruption.type,
                  delayMinutes: disruption.delayMinutes,
                  reason: disruption.reason,
              }
            : null,
        repairOptions: disruption ? toRepairOptions(disruption.options, total) : [],
        history: row.events.map(({ actor, message, createdAt }) => ({ actor, message, createdAt: toWib(createdAt) })),
    };
}
