// Ringkasan semua rencana milik pengguna, terbaru dulu (Docs/API.md, endpoint 9).
import type { PlanSummary } from "@buywaee/contracts";
import { db } from "@buywaee/db";
import { toWib } from "../catalog/wib";
import { planTotal } from "../pricing/totals";
import { isFinished } from "./is-finished";

export async function listPlans(userId: string): Promise<PlanSummary[]> {
    const rows = await db.plan.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        include: { items: { select: { price: true, status: true } } },
    });

    return rows.map(({ id, title, status, startDate, endDate, items }) => ({
        id,
        title,
        status,
        startDate: toWib(startDate).slice(0, 10),
        endDate: toWib(endDate).slice(0, 10),
        total: planTotal(items),
        isFinished: isFinished({ status, endDate }),
    }));
}
