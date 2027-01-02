// Baca satu rencana milik pengguna (Docs/API.md, endpoint 10).
import type { Plan } from "@buywaee/contracts";
import { db } from "@buywaee/db";
import { isUuid } from "../clock";
import { AppError } from "../errors";
import { repairOptionInclude } from "../repairs/repair-options";
import { toPlan } from "./to-plan";

const station = { include: { city: true } } as const;

// Dipakai semua fungsi yang mengembalikan Plan, supaya barisnya cukup untuk toPlan
export const planInclude = {
    originCity: true,
    destinationCity: true,
    passengers: true,
    events: { orderBy: { createdAt: "asc" } },
    items: {
        orderBy: { startAt: "asc" },
        include: {
            transport: { include: { origin: station, destination: station } },
            room: { include: { hotel: { include: { city: true } } } },
            attraction: { include: { city: true } },
            disruptions: {
                where: { status: "OPEN" },
                include: { options: { where: { status: "PROPOSED" }, include: repairOptionInclude } },
            },
        },
    },
} as const;

const loadPlan = (userId: string, planId: string) =>
    db.plan.findFirst({ where: { id: planId, userId }, include: planInclude });
export type PlanRow = NonNullable<Awaited<ReturnType<typeof loadPlan>>>;

export async function findPlan(userId: string, planId: string): Promise<PlanRow> {
    // Postgres melempar error untuk ID yang bukan UUID, padahal artinya sama: tidak ada
    const plan = isUuid(planId) ? await loadPlan(userId, planId) : null;
    if (!plan) throw new AppError("NOT_FOUND", "Rencana tidak ditemukan.");
    return plan;
}

export async function getPlan(userId: string, planId: string): Promise<Plan> {
    return toPlan(await findPlan(userId, planId));
}
