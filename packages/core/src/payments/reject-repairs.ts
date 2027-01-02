// Tolak semua pilihan perbaikan yang ditawarkan tanpa mengubah pesanan rencana (Docs/API.md, endpoint 15).
import type { Plan } from "@buywaee/contracts";
import { db } from "@buywaee/db";
import { AppError } from "../errors";
import { findPlan, planInclude } from "../plans/get-plan";
import { toPlan } from "../plans/to-plan";

const notDisrupted = () => new AppError("INVALID_STATUS", "Rencana ini tidak sedang terganggu.");

export async function rejectRepairs(userId: string, planId: string): Promise<Plan> {
    const plan = await findPlan(userId, planId);
    const disruption = plan.items.flatMap((item) => item.disruptions)[0];
    if (plan.status !== "DISRUPTED" || !disruption) throw notDisrupted();

    return db.$transaction(async (tx) => {
        // Kunci gangguan terbuka agar penolakan tidak bertabrakan dengan persetujuan/refund bersamaan
        const { count } = await tx.disruption.updateMany({
            where: { id: disruption.id, status: "OPEN" },
            data: { status: "OPEN" },
        });
        if (!count) throw notDisrupted();

        await tx.repairOption.updateMany({
            where: { disruptionId: disruption.id, status: "PROPOSED" },
            data: { status: "REJECTED" },
        });

        const updated = await tx.plan.update({
            where: { id: planId },
            data: { events: { create: { actor: "USER", message: "Semua pilihan perbaikan ditolak" } } },
            include: planInclude,
        });
        return toPlan(updated);
    });
}
