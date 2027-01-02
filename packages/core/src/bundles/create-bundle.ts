// Susun 1 bundle termurah yang masuk budget dan simpan sebagai rencana DRAFT (Docs/API.md, endpoint 7).
import { randomUUID } from "node:crypto";
import type { Plan, PlanItem } from "@buywaee/contracts";
import { db } from "@buywaee/db";
import { listCities } from "../catalog/cities";
import { toWib } from "../catalog/wib";
import { AppError } from "../errors";
import { sortItems } from "../plans/sort-items";
import { countPayingPeople } from "../pricing/people";
import { planTotal } from "../pricing/totals";
import { toBundleItems } from "./bundle-items";
import { findBundle } from "./find-bundle";
import { planTitle } from "./plan-title";
import { suggestChanges } from "./suggest-changes";
import type { BundleSearch } from "./trip-legs";

export type BundleRequest = BundleSearch & { budget: number };

const toItemRow = ({ id, type, refId, startAt, endAt, quantity, price, dependsOnItemId }: PlanItem) => ({
    id,
    type,
    transportId: type === "TRANSPORT" ? refId : null,
    roomId: type === "HOTEL" ? refId : null,
    attractionId: type === "ATTRACTION" ? refId : null,
    startAt: new Date(startAt),
    endAt: new Date(endAt),
    quantity,
    price,
    dependsOnItemId,
});

export async function createBundle(userId: string, request: BundleRequest): Promise<Plan> {
    const { startDate, adults, childAges, budget } = request;
    const [result, cities] = await Promise.all([findBundle(request), listCities()]);
    if (!result.ok) throw new AppError("VALIDATION_ERROR", result.reason);

    const { bundle, legs } = result;
    if (bundle.total > budget) {
        throw new AppError("BUDGET_NOT_MET", "Tidak ada bundle yang masuk budget.", {
            cheapestTotal: bundle.total,
            suggestions: await suggestChanges(request, bundle.total, budget),
        });
    }

    const cityName = (id: string) => cities.find((city) => city.id === id)?.name ?? id;
    const route = [request.from, ...legs.map((leg) => leg.to)].map(cityName);
    // Tujuan utama rencana beberapa kota adalah kota terakhir tempat menginap
    const destinationId = [...legs].reverse().find(({ nights }) => nights > 0)!.to;
    const endDate = legs[legs.length - 1].date;
    const items = toBundleItems(bundle, route, countPayingPeople(adults, childAges));
    const id = randomUUID();
    const title = planTitle(route, startDate, endDate);
    const event = { actor: "AGENT" as const, message: "Bundle disusun", createdAt: new Date() };

    await db.plan.create({
        data: {
            id,
            userId,
            originCityId: request.from,
            destinationCityId: destinationId,
            title,
            startDate: new Date(startDate),
            endDate: new Date(endDate),
            adults,
            childAges,
            budget,
            status: "DRAFT",
            items: { create: items.map(toItemRow) },
            events: { create: event },
        },
    });

    return {
        id,
        title,
        status: "DRAFT",
        from: route[0],
        to: cityName(destinationId),
        startDate,
        endDate,
        adults,
        childAges,
        budget,
        total: planTotal(items),
        summary: null,
        items: sortItems(items),
        passengers: [],
        disruption: null,
        repairOptions: [],
        history: [{ ...event, createdAt: toWib(event.createdAt) }],
    };
}
