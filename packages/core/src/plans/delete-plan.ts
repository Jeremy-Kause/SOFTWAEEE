// Hapus draf atau perjalanan yang sudah selesai (Docs/API.md, endpoint 21). Saldo dan stok tidak berubah.
import type { PlanRef } from "@buywaee/contracts";
import { db } from "@buywaee/db";
import { AppError } from "../errors";
import { findPlan } from "./get-plan";
import { isFinished } from "./is-finished";

const notDeletable = () =>
    new AppError("INVALID_STATUS", "Perjalanan yang sudah dibayar baru bisa dihapus setelah selesai.");

export async function deletePlan(userId: string, planId: string): Promise<PlanRef> {
    const plan = await findPlan(userId, planId);
    if (plan.status !== "DRAFT" && !isFinished(plan)) throw notDeletable();

    // Syarat status: draf yang baru saja dibayar di tab lain tidak ikut terhapus
    const { count } = await db.plan.deleteMany({ where: { id: planId, userId, status: plan.status } });
    if (!count) throw notDeletable();
    return { planId };
}
