// Ubah bundle terpilih menjadi pesanan rencana. Isi tiap ruas bergantung pada transportasinya (Docs/ERD.md, plan_items).
import { randomUUID } from "node:crypto";
import type { PlanItem } from "@buywaee/contracts";
import { fromLocal, offsetOf, toLocal } from "../catalog/wib";
import type { Bundle } from "./cheapest-bundle";
import { visitTime } from "./visit-time";

// cityNames: kota asal, lalu kota tujuan tiap ruas
export function toBundleItems({ legs }: Bundle, cityNames: string[], people: number): PlanItem[] {
    const ids = legs.map(() => randomUUID());

    return legs.flatMap(({ transport, stay, visit }, i): PlanItem[] => {
        const [fromCity, city] = [cityNames[i], cityNames[i + 1]];
        const utcOffset = offsetOf(transport.arriveAt);
        const local = (date: Date) => toLocal(date, utcOffset);
        const base = { city, status: "ACTIVE" as const, statusReason: null, bookingCode: null };
        const dependent = () => ({ ...base, id: randomUUID(), dependsOnItemId: ids[i], mode: null, fromCity: null });
        const time = visit && visitTime(visit.date, visit.attraction.openTime, utcOffset);

        return [
            {
                ...base,
                id: ids[i],
                dependsOnItemId: i ? ids[i - 1] : null,
                type: "TRANSPORT",
                mode: transport.mode,
                fromCity,
                refId: transport.id,
                title: `${transport.code} ${fromCity}–${city}`,
                startAt: transport.departAt,
                endAt: transport.arriveAt,
                quantity: people,
                price: transport.totalPrice,
            },
            ...(stay
                ? [
                      {
                          ...dependent(),
                          type: "HOTEL" as const,
                          refId: stay.room.roomId,
                          title: `${stay.room.hotel}, ${stay.room.room}`,
                          startAt: local(fromLocal(stay.checkIn, stay.room.checkInTime, utcOffset)),
                          endAt: local(fromLocal(stay.checkOut, stay.room.checkOutTime, utcOffset)),
                          quantity: stay.room.roomsNeeded,
                          price: stay.room.totalPrice,
                      },
                  ]
                : []),
            ...(visit && time
                ? [
                      {
                          ...dependent(),
                          type: "ATTRACTION" as const,
                          refId: visit.attraction.id,
                          title: visit.attraction.name,
                          startAt: local(time.startAt),
                          endAt: local(time.endAt),
                          quantity: people,
                          price: visit.attraction.price * people,
                      },
                  ]
                : []),
        ];
    });
}
