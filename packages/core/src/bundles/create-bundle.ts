// Susun 1 bundle termurah yang masuk budget dan simpan sebagai rencana DRAFT (Docs/API.md, endpoint 7).
import { randomUUID } from "node:crypto";
import type { Plan, PlanItem } from "@buywaee/contracts";
import { db } from "@buywaee/db";
import { listCities } from "../catalog/cities";
import { toWib } from "../catalog/wib";
import { AppError } from "../errors";
import { countPayingPeople } from "../pricing/people";
import { planTotal } from "../pricing/totals";
import { toBundleItems } from "./bundle-items";
import { findBundle, type BundleSearch } from "./find-bundle";
import { planTitle } from "./plan-title";
import { suggestChanges } from "./suggest-changes";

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
    const { startDate, endDate, adults, childAges, budget } = request;
    const [result, cities] = await Promise.all([findBundle(request), listCities()]);
    if (!result.ok) throw new AppError("VALIDATION_ERROR", result.reason);

    const { bundle } = result;
    if (bundle.total > budget) {
        throw new AppError("BUDGET_NOT_MET", "Tidak ada bundle yang masuk budget.", {
            cheapestTotal: bundle.total,
            suggestions: await suggestChanges(request, bundle.total, budget),
        });
    }

    const cityName = (id: string) => cities.find((city) => city.id === id)?.name ?? id;
    const from = cityName(request.from);
    const to = cityName(request.to);
    const people = countPayingPeople(adults, childAges);
    const items = toBundleItems(bundle, { fromName: from, toName: to, startDate, endDate, people });
    const id = randomUUID();
    const title = planTitle(from, to, startDate, endDate);
    const event = { actor: "AGENT" as const, message: "Bundle disusun", createdAt: new Date() };

    await db.plan.create({
        data: {
            id,
            userId,
            originCityId: request.from,
            destinationCityId: request.to,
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
        from,
        to,
        startDate,
        endDate,
        adults,
        childAges,
        budget,
        total: planTotal(items),
        summary: null,
        items,
        passengers: [],
        disruption: null,
        repairOptions: [],
        history: [{ ...event, createdAt: toWib(event.createdAt) }],
    };
}
