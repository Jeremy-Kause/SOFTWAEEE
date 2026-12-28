// Setujui dan bayar satu rencana dari saldo simulasi (Docs/API.md, endpoint 12; ARCHITECTURE.md bagian 7).
import type { Plan } from "@buywaee/contracts";
import { db } from "@buywaee/db";
import { AppError } from "../errors";
import { findPlan, planInclude } from "../plans/get-plan";
import { toPlan } from "../plans/to-plan";
import { planTotal } from "../pricing/totals";
import { bookingCode } from "./booking-code";
import { checkPassengers } from "./check-passengers";
import { currentPrice, takeStock, type Tx } from "./stock";
import { verifyPin } from "./verify-pin";

export type PayRequest = {
    expectedTotal: number;
    pin: string;
    passengers: { fullName: string; age: number }[];
};

const alreadyPaid = () => new AppError("INVALID_STATUS", "Rencana ini sudah dibayar.");

async function takeBalance(tx: Tx, userId: string, total: number): Promise<void> {
    const { count } = await tx.profile.updateMany({
        where: { id: userId, balance: { gte: total } },
        data: { balance: { decrement: total } },
    });
    if (count) return;

    const { balance } = await tx.profile.findUniqueOrThrow({ where: { id: userId }, select: { balance: true } });
    const shortage = total - balance;
    throw new AppError(
        "INSUFFICIENT_BALANCE",
        `Saldo kurang Rp${shortage.toLocaleString("id-ID")}. Pilih hotel atau transportasi yang lebih murah.`,
        { shortage },
    );
}

export async function payPlan(userId: string, planId: string, request: PayRequest): Promise<Plan> {
    const { expectedTotal, pin, passengers } = request;
    const draft = await findPlan(userId, planId);
    if (draft.status !== "DRAFT") throw alreadyPaid();
    checkPassengers(passengers, draft.adults, draft.childAges);
    await verifyPin(userId, pin);

    const paid = await db.$transaction(async (tx) => {
        // Status diubah dulu: klik kedua menunggu di sini, lalu tidak menemukan DRAFT lagi
        const { count } = await tx.plan.updateMany({
            where: { id: planId, userId, status: "DRAFT" },
            data: { status: "ACTIVE" },
        });
        if (!count) throw alreadyPaid();

        // Dibaca setelah terkunci, karena isinya bisa saja baru diubah
        const { items } = await tx.plan.findUniqueOrThrow({ where: { id: planId }, include: planInclude });
        const priced: typeof items = [];
        for (const item of items) priced.push({ ...item, price: await currentPrice(tx, item) });
        const total = planTotal(priced);

        if (total !== expectedTotal) {
            // Harga baru disimpan supaya pengguna melihat total yang bisa disetujui, jadi transaksinya tidak dibatalkan
            for (const { id, price } of priced) await tx.planItem.update({ where: { id }, data: { price } });
            await tx.plan.update({ where: { id: planId }, data: { status: "DRAFT" } });
            return null;
        }

        for (const item of priced) {
            await takeStock(tx, item);
            await tx.planItem.update({
                where: { id: item.id },
                data: { price: item.price, bookingCode: bookingCode() },
            });
        }
        await takeBalance(tx, userId, total);

        return tx.plan.update({
            where: { id: planId },
            data: {
                passengers: { create: passengers },
                payments: { create: { type: "PAYMENT", amount: total } },
                events: { create: { actor: "USER", message: "Bundle disetujui dan dibayar" } },
            },
            include: planInclude,
        });
    });

    if (!paid) {
        throw new AppError("PRICE_CHANGED", "Harga berubah sejak kamu melihatnya. Belum ada yang dibayar. Periksa lagi totalnya.");
    }
    return toPlan(paid);
}
