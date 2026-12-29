// Periksa jadwal pilihan pengguna, lalu ubah menjadi baris plan_items (Docs/ERD.md, plan_items dan aturan 15).
import { randomUUID } from "node:crypto";
import type { Transport } from "@buywaee/contracts";
import { checkSchedule } from "../bundles/schedule";
import { visitTime } from "../bundles/visit-time";
import { fromWib } from "../catalog/wib";
import { AppError } from "../errors";
import type { PlanTrip, Selection } from "./find-selection";

const times = (transport: Transport) => ({
    departAt: new Date(transport.departAt),
    arriveAt: new Date(transport.arriveAt),
});

function findProblems({ outbound, inbound, hotel, visits }: Selection, { startDate, endDate }: PlanTrip): string[] {
    const problems = checkSchedule({
        outbound: outbound && times(outbound),
        inbound: inbound && times(inbound),
        hotel,
        attractions: visits.map(({ attraction, date }) => ({ ...attraction, date })),
    }).clashes.map(({ message }) => message);

    const dates = [
        ...[outbound, inbound].flatMap((transport) => (transport ? [transport.departAt.slice(0, 10)] : [])),
        ...(hotel ? [hotel.checkIn, hotel.checkOut] : []),
        ...visits.map(({ date }) => date),
    ];
    if (dates.some((date) => date < startDate || date > endDate)) {
        problems.push("Semua pesanan harus berada di antara tanggal pergi dan pulang.");
    }

    const visitTimes = visits
        .map(({ attraction, date }) => ({ name: attraction.name, ...visitTime(date, attraction.openTime) }))
        .sort((a, b) => a.startAt.getTime() - b.startAt.getTime());
    visitTimes.slice(1).forEach((visit, i) => {
        const previous = visitTimes[i];
        if (visit.startAt < previous.endAt) {
            problems.push(`Jam kunjungan ke ${previous.name} dan ${visit.name} bertumpuk.`);
        }
    });
    return problems;
}

export function toPlanItems(selection: Selection, trip: PlanTrip) {
    const problems = findProblems(selection, trip);
    if (problems.length) throw new AppError("VALIDATION_ERROR", problems.join(" "));

    const { outbound, inbound, hotel, visits } = selection;
    const { people } = trip;
    const outboundId = randomUUID();
    const dependsOnItemId = outbound ? outboundId : null;
    const transportItem = (transport: Transport) => ({
        type: "TRANSPORT" as const,
        transportId: transport.id,
        startAt: new Date(transport.departAt),
        endAt: new Date(transport.arriveAt),
        quantity: people,
        price: transport.totalPrice,
    });

    // Transportasi pergi harus pertama, karena baris lain menunjuk kepadanya
    return [
        ...(outbound ? [{ id: outboundId, ...transportItem(outbound) }] : []),
        ...(hotel
            ? [
                  {
                      dependsOnItemId,
                      type: "HOTEL" as const,
                      roomId: hotel.room.roomId,
                      startAt: fromWib(hotel.checkIn, hotel.room.checkInTime),
                      endAt: fromWib(hotel.checkOut, hotel.room.checkOutTime),
                      quantity: hotel.room.roomsNeeded,
                      price: hotel.room.totalPrice,
                  },
              ]
            : []),
        ...visits.map(({ attraction, date }) => ({
            dependsOnItemId,
            type: "ATTRACTION" as const,
            attractionId: attraction.id,
            ...visitTime(date, attraction.openTime),
            quantity: people,
            price: attraction.price * people,
        })),
        ...(inbound ? [{ dependsOnItemId, ...transportItem(inbound) }] : []),
    ];
}
