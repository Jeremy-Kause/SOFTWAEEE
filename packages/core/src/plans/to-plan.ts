// Ubah rencana dari database menjadi bentuk Plan di API (Docs/API.md, "Bentuk Plan").
import type { Plan, PlanItem } from "@buywaee/contracts";
import { toLocal, toWib } from "../catalog/wib";
import { planTotal } from "../pricing/totals";
import { toRepairOptions } from "../repairs/repair-options";
import type { PlanRow } from "./get-plan";
import { sortItems } from "./sort-items";

type ItemDescription = Pick<PlanItem, "refId" | "title" | "mode" | "fromCity" | "city" | "startAt" | "endAt">;

// Tepat satu dari transport, room, dan attraction yang terisi (CHECK plan_items_ref_check di migrasi).
// Jamnya lokal: berangkat menurut kota asal, tiba menurut kota tujuan.
function describeItem({ transport, room, attraction, startAt, endAt }: PlanRow["items"][number]): ItemDescription {
    if (transport) {
        const { id, code, mode } = transport;
        const [from, to] = [transport.origin.city, transport.destination.city];
        return {
            refId: id,
            title: `${code} ${from.name}–${to.name}`,
            mode,
            fromCity: from.name,
            city: to.name,
            startAt: toLocal(startAt, from.utcOffset),
            endAt: toLocal(endAt, to.utcOffset),
        };
    }
    const city = room ? room.hotel.city : attraction!.city;
    return {
        refId: room ? room.id : attraction!.id,
        title: room ? `${room.hotel.name}, ${room.name}` : attraction!.name,
        mode: null,
        fromCity: null,
        city: city.name,
        startAt: toLocal(startAt, city.utcOffset),
        endAt: toLocal(endAt, city.utcOffset),
    };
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
        items: sortItems(row.items.map((item) => ({
            id: item.id,
            type: item.type,
            ...describeItem(item),
            quantity: item.quantity,
            price: item.price,
            status: item.status,
            statusReason: item.statusReason,
            dependsOnItemId: item.dependsOnItemId,
            bookingCode: item.bookingCode,
        }))),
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
