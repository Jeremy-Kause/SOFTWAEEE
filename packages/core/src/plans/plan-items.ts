// Periksa jadwal pilihan pengguna, lalu ubah menjadi baris plan_items (Docs/ERD.md, plan_items dan aturan 15).
import { randomUUID } from "node:crypto";
import type { Transport } from "@buywaee/contracts";
import { checkSchedule } from "../bundles/schedule";
import { visitTime } from "../bundles/visit-time";
import { fromLocal } from "../catalog/wib";
import { AppError } from "../errors";
import type { PlanTrip, SelectedLeg } from "./find-selection";

const times = (transport: Transport) => ({
    departAt: new Date(transport.departAt),
    arriveAt: new Date(transport.arriveAt),
});

function findProblems(selection: SelectedLeg[], { legs, startDate, endDate }: PlanTrip): string[] {
    // Periksa tiap kota singgah: transportasi yang mengantar ke sana, isinya, lalu transportasi berikutnya
    const problems = selection.slice(0, -1).flatMap(({ transport, hotel, visits }, i) => {
        const next = selection[i + 1].transport;
        const [outbound, inbound] = [legs[i].name, legs[i + 1].name];
        return checkSchedule({
            outbound: transport && times(transport),
            inbound: next && times(next),
            hotel,
            attractions: visits.map(({ attraction, date }) => ({ ...attraction, date })),
            utcOffset: legs[i].utcOffset,
            names: outbound && inbound ? { outbound, inbound } : undefined,
        }).clashes.map(({ message }) => message);
    });

    const dates = selection.flatMap(({ transport, hotel, visits }) => [
        ...(transport ? [transport.departAt.slice(0, 10)] : []),
        ...(hotel ? [hotel.checkIn, hotel.checkOut] : []),
        ...visits.map(({ date }) => date),
    ]);
    if (dates.some((date) => date < startDate || date > endDate)) {
        problems.push("Semua pesanan harus berada di antara tanggal pergi dan pulang.");
    }

    const visitTimes = selection
        .flatMap(({ visits }, i) =>
            visits.map(({ attraction, date }) => ({
                name: attraction.name,
                ...visitTime(date, attraction.openTime, legs[i].utcOffset),
            })),
        )
        .sort((a, b) => a.startAt.getTime() - b.startAt.getTime());
    visitTimes.slice(1).forEach((visit, i) => {
        const previous = visitTimes[i];
        if (visit.startAt < previous.endAt) {
            problems.push(`Jam kunjungan ke ${previous.name} dan ${visit.name} bertumpuk.`);
        }
    });
    return problems;
}

export function toPlanItems(selection: SelectedLeg[], trip: PlanTrip) {
    const problems = findProblems(selection, trip);
    if (problems.length) throw new AppError("VALIDATION_ERROR", problems.join(" "));

    const { legs, people } = trip;
    // Isi tiap kota bergantung pada transportasi yang mengantar ke sana, dan tiap transportasi pada yang sebelumnya
    const ids = selection.map(({ transport }) => (transport ? randomUUID() : null));

    // Transportasi selalu sebelum isi kotanya, karena baris lain menunjuk kepadanya
    return selection.flatMap(({ transport, hotel, visits }, i) => {
        const { utcOffset } = legs[i];
        const dependsOnItemId = ids[i];
        return [
            ...(transport
                ? [
                      {
                          id: ids[i]!,
                          dependsOnItemId: i ? ids[i - 1] : null,
                          type: "TRANSPORT" as const,
                          transportId: transport.id,
                          startAt: new Date(transport.departAt),
                          endAt: new Date(transport.arriveAt),
                          quantity: people,
                          price: transport.totalPrice,
                      },
                  ]
                : []),
            ...(hotel
                ? [
                      {
                          dependsOnItemId,
                          type: "HOTEL" as const,
                          roomId: hotel.room.roomId,
                          startAt: fromLocal(hotel.checkIn, hotel.room.checkInTime, utcOffset),
                          endAt: fromLocal(hotel.checkOut, hotel.room.checkOutTime, utcOffset),
                          quantity: hotel.room.roomsNeeded,
                          price: hotel.room.totalPrice,
                      },
                  ]
                : []),
            ...visits.map(({ attraction, date }) => ({
                dependsOnItemId,
                type: "ATTRACTION" as const,
                attractionId: attraction.id,
                ...visitTime(date, attraction.openTime, utcOffset),
                quantity: people,
                price: attraction.price * people,
            })),
        ];
    });
}
