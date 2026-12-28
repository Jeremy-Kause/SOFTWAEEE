// Susun 1 rekomendasi dan sampai 2 alternatif untuk rencana yang terganggu (Docs/API.md, endpoint 13).
import type { RepairOption, Transport } from "@buywaee/contracts";
import { db } from "@buywaee/db";
import { toWib } from "../catalog/wib";
import { AppError } from "../errors";
import { markAffected } from "../guard/mark-affected";
import { planTotal } from "../pricing/totals";
import { findChosenReplacement, findReplacements } from "./find-replacements";
import { pickOptions, type PickedOption } from "./pick-options";
import { buildCandidate, type RepairTrip } from "./repair-candidate";
import { toRepairOptions } from "./repair-options";
import { saveOptions } from "./save-options";

const MINUTE_MS = 60 * 1000;

export type RepairRequest = {
    avoidModes?: Transport["mode"][];
    departAfter?: string | null;
    transportId?: string | null;
};

const loadPlan = (userId: string, planId: string) =>
    db.plan.findFirst({
        where: { id: planId, userId },
        include: {
            items: {
                include: {
                    transport: { include: { origin: true, destination: true } },
                    room: { include: { hotel: true } },
                    attraction: true,
                    disruptions: true,
                },
            },
        },
    });

// Kalau gagal, pilihan lama dan rencana tidak berubah.
export async function createRepairs(
    userId: string,
    planId: string,
    request: RepairRequest = {},
): Promise<RepairOption[]> {
    const plan = await loadPlan(userId, planId);
    if (!plan) throw new AppError("NOT_FOUND", "Rencana tidak ditemukan.");

    const items = plan.items.filter((item) => item.status !== "REPLACED" && item.status !== "CANCELED");
    const source = items.find((item) => item.disruptions.some(({ status }) => status === "OPEN"));
    const disruption = source?.disruptions.find(({ status }) => status === "OPEN");
    if (plan.status !== "DISRUPTED" || !source?.transport || !disruption) {
        throw new AppError("INVALID_STATUS", "Rencana ini tidak sedang terganggu.");
    }

    const { transport } = source;
    const { type, delayMinutes } = disruption;
    const marks = markAffected(items, { itemId: source.id, type, delayMinutes });
    const affectedIds = marks.filter(({ status }) => status === "AFFECTED").map(({ id }) => id);

    const context = {
        source,
        isOutbound: transport.origin.cityId === plan.originCityId,
        others: items
            .filter((item) => item.id !== source.id)
            .map((item) => ({
                ...item,
                isAffected: affectedIds.includes(item.id),
                hotel: item.room?.hotel,
                attraction: item.attraction ?? undefined,
            })),
        endDate: toWib(plan.endDate).slice(0, 10),
    };
    const search = {
        from: transport.origin.cityId,
        to: transport.destination.cityId,
        people: source.quantity,
        disruptionId: disruption.id,
        disruptedIds: plan.items.flatMap((item) =>
            item.transportId && item.disruptions.length ? [item.transportId] : [],
        ),
        now: new Date(process.env.DEMO_NOW || Date.now()),
    };
    const delayMs = (delayMinutes ?? 0) * MINUTE_MS;
    const delayedTrip: RepairTrip = {
        transportId: null,
        mode: transport.mode,
        class: transport.class,
        departAt: new Date(source.startAt.getTime() + delayMs),
        arriveAt: new Date(source.endAt.getTime() + delayMs),
        price: source.price,
    };

    let options: PickedOption[];
    if (request.transportId) {
        const candidate = buildCandidate(context, await findChosenReplacement(search, request.transportId));
        if (candidate.clashes.length) throw new AppError("NO_OPTION", candidate.clashes[0].message);
        options = [{ label: "MANUAL", isRecommended: true, candidate }];
    } else if (type === "DELAYED" && !affectedIds.length) {
        // Aturan 14: tidak ada yang perlu diubah
        options = [{ label: "KEEP", isRecommended: true, candidate: buildCandidate(context, delayedTrip) }];
    } else {
        const { avoidModes = [], departAfter } = request;
        const startDate = toWib(source.startAt).slice(0, 10);
        const replacements = await findReplacements(search, startDate, context.endDate);
        const trips = (type === "DELAYED" ? [delayedTrip, ...replacements] : replacements).filter(
            (trip) => !avoidModes.includes(trip.mode) && (!departAfter || trip.departAt >= new Date(departAfter)),
        );
        options = pickOptions(
            trips.map((trip) => buildCandidate(context, trip)),
            transport,
        );
    }
    if (!options.length) {
        throw new AppError("NO_OPTION", "Tidak ada transportasi pengganti yang kursinya cukup dan jadwalnya cocok.");
    }

    return toRepairOptions(await saveOptions(disruption.id, options), planTotal(items));
}
