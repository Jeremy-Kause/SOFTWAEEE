// Ubah baris keberangkatan menjadi hasil pencarian: kursi cukup, termurah dulu.
import type { Transport } from "@buywaee/contracts";
import { toWib } from "./wib";

export type TransportRow = {
    id: string;
    mode: Transport["mode"];
    operator: string;
    code: string;
    class: string;
    departAt: Date;
    arriveAt: Date;
    price: number;
    seatsLeft: number;
    origin: { name: string };
    destination: { name: string };
};

export function toTransportResults(rows: TransportRow[], people: number, held: Map<string, number>): Transport[] {
    return rows
        .map((row) => ({
            id: row.id,
            mode: row.mode,
            operator: row.operator,
            code: row.code,
            class: row.class,
            from: row.origin.name,
            to: row.destination.name,
            departAt: toWib(row.departAt),
            arriveAt: toWib(row.arriveAt),
            price: row.price,
            totalPrice: row.price * people,
            seatsLeft: row.seatsLeft - (held.get(row.id) ?? 0),
        }))
        .filter((result) => result.seatsLeft >= people)
        .sort((a, b) => a.price - b.price || a.departAt.localeCompare(b.departAt));
}