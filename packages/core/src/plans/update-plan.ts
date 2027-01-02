// Ganti seluruh pesanan pada rencana yang belum dibayar (Docs/API.md, endpoint 11).
import type { Plan } from "@buywaee/contracts";
import { db } from "@buywaee/db";
import { toWib } from "../catalog/wib";
import { AppError } from "../errors";
import { countPayingPeople } from "../pricing/people";
import { findSelection, type PlanItemInput } from "./find-selection";
import { findPlan, planInclude } from "./get-plan";
import { toPlanItems } from "./plan-items";
import { planLegs } from "./plan-legs";
import { toPlan } from "./to-plan";

const notDraft = () => new AppError("INVALID_STATUS", "Rencana yang sudah dibayar tidak bisa diubah.");

// actor: tool agen memakai fungsi yang sama, dan riwayat mencatat siapa yang mengubah
export async function updatePlan(
    userId: string,
    planId: string,
    request: { items: PlanItemInput[] },
    actor: "USER" | "AGENT" = "USER",
): Promise<Plan> {
    const plan = await findPlan(userId, planId);
    if (plan.status !== "DRAFT") throw notDraft();

    const trip = {
        legs: planLegs(plan),
        startDate: toWib(plan.startDate).slice(0, 10),
        endDate: toWib(plan.endDate).slice(0, 10),
        people: countPayingPeople(plan.adults, plan.childAges),
    };
    const items = toPlanItems(await findSelection(trip, request.items), trip);

    const updated = await db.$transaction(async (tx) => {
        // Update bersyarat ini mengunci rencananya, supaya isinya tidak berubah saat sedang dibayar
        const { count } = await tx.plan.updateMany({
            where: { id: planId, status: "DRAFT" },
            data: { status: "DRAFT" },
        });
        if (!count) throw notDraft();

        await tx.planItem.deleteMany({ where: { planId } });
        return tx.plan.update({
            where: { id: planId },
            data: { items: { create: items }, events: { create: { actor, message: "Isi rencana diubah" } } },
            include: planInclude,
        });
    });
    return toPlan(updated);
}
