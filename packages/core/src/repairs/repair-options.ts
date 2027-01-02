// Ubah pilihan perbaikan dari database menjadi bentuk API, termasuk teks sebelum dan sesudah (Docs/API.md).
import type { RepairOption, Transport } from "@buywaee/contracts";
import { weekdayName } from "../bundles/date-range";
import { toLocal, toWib } from "../catalog/wib";

const station = { include: { city: true } } as const;
const transport = { include: { origin: station, destination: station } } as const;

// Dipakai semua pembaca repair_options, supaya barisnya cukup untuk toRepairOptions
export const repairOptionInclude = {
    changes: { include: { transport, planItem: { include: { transport, attraction: { include: { city: true } } } } } },
} as const;

type Located = { city: { utcOffset: number } };
type TransportName = Pick<Transport, "mode" | "operator" | "code"> & { origin: Located; destination: Located };
type RepairChangeRow = {
    planItemId: string;
    action: "REPLACE" | "UPDATE";
    startAt: Date | null;
    endAt: Date | null;
    newPrice: number;
    fee: number;
    transport: TransportName | null;
    planItem: {
        type: "TRANSPORT" | "HOTEL" | "ATTRACTION";
        startAt: Date;
        endAt: Date;
        transport: TransportName | null;
        attraction: Located | null;
    };
};
export type RepairOptionRow = Pick<
    RepairOption,
    "id" | "label" | "isRecommended" | "reason" | "notes" | "priceDiff"
> & { expiresAt: Date; changes: RepairChangeRow[] };

const LABEL_ORDER: RepairOption["label"][] = ["KEEP", "CHEAPEST", "FASTEST", "COMFORTABLE", "MANUAL"];

const day = (date: Date, utcOffset = 7) => weekdayName(toLocal(date, utcOffset).slice(0, 10));
const clock = (date: Date, utcOffset = 7) => toLocal(date, utcOffset).slice(11, 16).replace(":", ".");
const nameOf = (transport: TransportName | null) =>
    transport ? (transport.mode === "TRAIN" ? transport.code : transport.operator) : "Transportasi";

// Mis. "KN 72, 08.00–15.00" → "Bus Sinar Lintas, 11.00–20.00", atau dengan nama hari kalau harinya berbeda
function describe({ planItem, transport, startAt, endAt }: RepairChangeRow): { before: string; after: string } {
    const newStart = startAt ?? planItem.startAt;
    const newEnd = endAt ?? planItem.endAt;

    if (planItem.type === "HOTEL") {
        return { before: `Check-in ${day(planItem.startAt)}`, after: `Check-in ${day(newStart)}` };
    }
    if (planItem.type === "ATTRACTION") {
        const zone = planItem.attraction?.city.utcOffset;
        const visit = (date: Date) => `${day(date, zone)} ${clock(date, zone)}`;
        return { before: visit(planItem.startAt), after: visit(newStart) };
    }
    // Pengganti selalu di rute yang sama, jadi zona asal dan tujuannya juga sama
    const route = transport ?? planItem.transport;
    const [from, to] = [route?.origin.city.utcOffset ?? 7, route?.destination.city.utcOffset ?? 7];
    const sameDay = toLocal(planItem.startAt, from).slice(0, 10) === toLocal(newStart, from).slice(0, 10);
    const trip = (name: string, start: Date, end: Date) =>
        sameDay ? `${name}, ${clock(start, from)}–${clock(end, to)}` : `${name}, ${day(start, from)} ${clock(start, from)}`;
    return {
        before: trip(nameOf(planItem.transport), planItem.startAt, planItem.endAt),
        after: trip(nameOf(transport ?? planItem.transport), newStart, newEnd),
    };
}

// currentTotal: total rencana sebelum diperbaiki. Rekomendasi selalu di urutan pertama.
export function toRepairOptions(rows: RepairOptionRow[], currentTotal: number): RepairOption[] {
    return [...rows]
        .sort(
            (a, b) =>
                Number(b.isRecommended) - Number(a.isRecommended) ||
                LABEL_ORDER.indexOf(a.label) - LABEL_ORDER.indexOf(b.label),
        )
        .map((row) => ({
            id: row.id,
            label: row.label,
            isRecommended: row.isRecommended,
            reason: row.reason,
            notes: row.notes,
            priceDiff: row.priceDiff,
            newTotal: currentTotal + row.priceDiff,
            expiresAt: toWib(row.expiresAt),
            changes: [...row.changes]
                .sort((a, b) => a.planItem.startAt.getTime() - b.planItem.startAt.getTime())
                .map((change) => ({
                    itemId: change.planItemId,
                    action: change.action,
                    mode: change.transport?.mode ?? null,
                    ...describe(change),
                    newPrice: change.newPrice,
                    fee: change.fee,
                })),
        }));
}
