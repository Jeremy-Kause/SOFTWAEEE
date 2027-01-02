// Susun 1 rekomendasi dan sampai 2 alternatif untuk rencana yang terganggu (Docs/API.md, endpoint 13).
import type { RepairOption, Transport } from "@buywaee/contracts";
import { db } from "@buywaee/db";
import type { Schedule } from "../bundles/schedule";
import { toLocal, toWib } from "../catalog/wib";
import { demoNow, isUuid } from "../clock";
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

const station = { include: { city: true } } as const;

const loadPlan = (userId: string, planId: string) =>
    isUuid(planId)
        ? db.plan.findFirst({
              where: { id: planId, userId },
              include: {
                  items: {
                      include: {
                          transport: { include: { origin: station, destination: station } },
                          room: { include: { hotel: { include: { city: true } } } },
                          attraction: { include: { city: true } },
                          disruptions: true,
                      },
                  },
              },
          })
        : Promise.resolve(null);

type Item = NonNullable<Awaited<ReturnType<typeof loadPlan>>>["items"][number];
type Station = NonNullable<Item["transport"]>["origin"];

const tripTo = ({ city }: Station) => `transportasi ke ${city.name}`;

// Isi kota asal pada rencana beberapa kota, supaya penggantinya tetap cocok dengan hotel dan wisata di sana
function cityStop(arriving: Item, items: Item[], origin: Station, destination: Station): Schedule {
    const { utcOffset } = origin.city;
    const localDate = (date: Date) => toLocal(date, utcOffset).slice(0, 10);
    const hotel = items.find((item) => item.room);
    return {
        outbound: { departAt: arriving.startAt, arriveAt: arriving.endAt },
        hotel: hotel && { checkIn: localDate(hotel.startAt), checkOut: localDate(hotel.endAt) },
        attractions: items.flatMap(({ attraction, startAt }) =>
            attraction ? [{ ...attraction, date: localDate(startAt) }] : [],
        ),
        utcOffset,
        names: { outbound: tripTo(origin), inbound: tripTo(destination) },
    };
}

// Kalau gagal, pilihan lama dan rencana tidak berubah.
export async function createRepairs(
    userId: string,
    planId: string,
    request: RepairRequest = {},
): Promise<RepairOption[]> {
    const plan = await loadPlan(userId, planId);
    if (!plan) throw new AppError("NOT_FOUND", "Rencana tidak ditemukan.");

    const items = plan.items
        .filter((item) => item.status !== "REPLACED" && item.status !== "CANCELED")
        .map((item) => {
            const city = item.transport?.destination.city ?? item.room?.hotel.city ?? item.attraction?.city;
            return { ...item, utcOffset: city?.utcOffset ?? 7 };
        });
    const source = items.find((item) => item.disruptions.some(({ status }) => status === "OPEN"));
    const disruption = source?.disruptions.find(({ status }) => status === "OPEN");
    if (plan.status !== "DISRUPTED" || !source?.transport || !disruption) {
        throw new AppError("INVALID_STATUS", "Rencana ini tidak sedang terganggu.");
    }

    const { transport } = source;
    const { type, delayMinutes } = disruption;
    const marks = markAffected(items, { itemId: source.id, type, delayMinutes });
    const affectedIds = marks.filter(({ status }) => status === "AFFECTED").map(({ id }) => id);

    const { origin, destination } = transport;
    // Isi kota tujuan bergantung pada transportasi ini; isi kota asalnya bergantung pada transportasi sebelumnya
    const arriving = items.find(({ id }) => id === source.dependsOnItemId);
    const atOrigin = items.filter((item) => item.id !== source.id && item.dependsOnItemId === source.dependsOnItemId);
    const atDestination = items.filter((item) => item.dependsOnItemId === source.id);
    const isOutbound = atDestination.length > 0;
    const next = atDestination.find((item) => item.transport);

    const context = {
        source,
        isOutbound,
        others: (isOutbound ? atDestination : [...(arriving ? [arriving] : []), ...atOrigin]).map((item) => ({
            ...item,
            isAffected: affectedIds.includes(item.id),
            hotel: item.room?.hotel,
            attraction: item.attraction ?? undefined,
        })),
        endDate: next?.transport
            ? toLocal(next.startAt, next.transport.origin.city.utcOffset).slice(0, 10)
            : toWib(plan.endDate).slice(0, 10),
        utcOffset: (isOutbound ? destination : origin).city.utcOffset,
        names: isOutbound
            ? { outbound: tripTo(destination), inbound: next?.transport ? tripTo(next.transport.destination) : "" }
            : { outbound: tripTo(origin), inbound: tripTo(destination) },
        previous: isOutbound && arriving ? cityStop(arriving, atOrigin, origin, destination) : undefined,
    };
    const search = {
        from: origin.cityId,
        to: destination.cityId,
        people: source.quantity,
        disruptionId: disruption.id,
        disruptedIds: plan.items.flatMap((item) =>
            item.transportId && item.disruptions.length ? [item.transportId] : [],
        ),
        now: demoNow(),
    };
    const delayMs = (delayMinutes ?? 0) * MINUTE_MS;
    const delayedTrip: RepairTrip = {
        transportId: null,
        mode: transport.mode,
        class: transport.class,
        departAt: new Date(source.startAt.getTime() + delayMs),
        arriveAt: new Date(source.endAt.getTime() + delayMs),
        price: source.price,
        utcOffset: destination.city.utcOffset,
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
        const startDate = toLocal(source.startAt, origin.city.utcOffset).slice(0, 10);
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
