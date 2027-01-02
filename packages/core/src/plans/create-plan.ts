// Simpan pilihan pengguna sendiri sebagai rencana DRAFT (Docs/API.md, endpoint 8).
import type { Plan } from "@buywaee/contracts";
import { db } from "@buywaee/db";
import { planTitle } from "../bundles/plan-title";
import { listCities } from "../catalog/cities";
import { AppError } from "../errors";
import { countPayingPeople } from "../pricing/people";
import { findSelection, type PlanItemInput } from "./find-selection";
import { planInclude } from "./get-plan";
import { toPlanItems } from "./plan-items";
import { roundTripLegs } from "./plan-legs";
import { toPlan } from "./to-plan";

export type PlanRequest = {
    from: string;
    to: string;
    startDate: string;
    endDate: string;
    adults: number;
    childAges: number[];
    budget: number | null;
    items: PlanItemInput[];
};

export async function createPlan(userId: string, request: PlanRequest): Promise<Plan> {
    const { from, to, startDate, endDate, adults, childAges, budget } = request;
    const cities = await listCities();
    const origin = cities.find((city) => city.id === from);
    const destination = cities.find((city) => city.id === to);
    if (!origin || !destination) throw new AppError("VALIDATION_ERROR", "Kota asal atau tujuan tidak ditemukan.");

    const legs = roundTripLegs(origin, destination, startDate, endDate);
    const trip = { legs, startDate, endDate, people: countPayingPeople(adults, childAges) };
    const items = toPlanItems(await findSelection(trip, request.items), trip);

    const plan = await db.plan.create({
        data: {
            userId,
            originCityId: from,
            destinationCityId: to,
            title: planTitle([origin.name, destination.name], startDate, endDate),
            startDate: new Date(startDate),
            endDate: new Date(endDate),
            adults,
            childAges,
            budget,
            items: { create: items },
            events: { create: { actor: "USER", message: "Rencana dibuat" } },
        },
        include: planInclude,
    });
    return toPlan(plan);
}
