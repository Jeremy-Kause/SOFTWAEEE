// Batalkan pesanan yang terganggu saja dan kembalikan dananya 100% dengan PIN (Docs/API.md, endpoint 16; Docs/ERD.md, aturan 9).
import type { PinRequest, Plan } from "@buywaee/contracts";
import { db } from "@buywaee/db";
import { AppError } from "../errors";
import { findPlan, planInclude } from "../plans/get-plan";
import { toPlan } from "../plans/to-plan";
import { verifyPin } from "./verify-pin";

const notDisrupted = () => new AppError("INVALID_STATUS", "Rencana ini tidak sedang terganggu.");

export async function refundPlan(userId: string, planId: string, request: PinRequest): Promise<Plan> {
    const preview = await findPlan(userId, planId);
    const sourcePreview = preview.items.find((item) => item.disruptions.length > 0);
    if (preview.status !== "DISRUPTED" || !sourcePreview) throw notDisrupted();

    // Cek PIN di luar transaksi refund agar hitungan salah tetap tersimpan
    await verifyPin(userId, request.pin);

    return db.$transaction(async (tx) => {
        // Kunci status lebih dulu supaya dua klik refund tidak mengembalikan dana dua kali
        const { count: planLocked } = await tx.plan.updateMany({
            where: { id: planId, userId, status: "DISRUPTED" },
            data: { status: "ACTIVE" },
        });
        if (!planLocked) throw notDisrupted();

        const current = await tx.plan.findUniqueOrThrow({ where: { id: planId }, include: planInclude });
        const source = current.items.find((item) => item.disruptions.length > 0);
        const disruption = source?.disruptions[0];
        if (!source || !disruption) throw notDisrupted();

        const { count: disruptionLocked } = await tx.disruption.updateMany({
            where: { id: disruption.id, status: "OPEN" },
            data: { status: "RESOLVED" },
        });
        if (!disruptionLocked) throw notDisrupted();

        await tx.repairOption.updateMany({
            where: { disruptionId: disruption.id, status: "PROPOSED" },
            data: { status: "REJECTED" },
        });

        await tx.planItem.update({
            where: { id: source.id },
            data: { status: "CANCELED", statusReason: null },
        });
        await tx.planItem.updateMany({
            where: { planId, status: "AFFECTED" },
            data: { status: "ACTIVE", statusReason: null },
        });

        await tx.profile.update({
            where: { id: userId },
            data: { balance: { increment: source.price } },
        });
        await tx.payment.create({
            data: { planId, type: "REFUND", amount: source.price },
        });

        const message = `Dana ${source.transport?.code ?? "pesanan terganggu"} dikembalikan 100% (Rp${source.price.toLocaleString("id-ID")})`;
        const updated = await tx.plan.update({
            where: { id: planId },
            data: { events: { create: { actor: "USER", message } } },
            include: planInclude,
        });
        return toPlan(updated);
    });
}
