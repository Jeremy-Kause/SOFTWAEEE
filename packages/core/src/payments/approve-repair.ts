// Setujui satu pilihan perbaikan dengan PIN dan terapkan seluruh perubahannya dalam satu transaksi (Docs/API.md, endpoint 14; Docs/ERD.md, aturan 8).
import type { PinRequest, Plan } from "@buywaee/contracts";
import { db } from "@buywaee/db";
import { isUuid, serverNow } from "../clock";
import { AppError } from "../errors";
import { planInclude } from "../plans/get-plan";
import { toPlan } from "../plans/to-plan";
import { takeBalance } from "./balance";
import { bookingCode } from "./booking-code";
import { takeStock } from "./stock";
import { verifyPin } from "./verify-pin";

const MINUTE_MS = 60 * 1000;
const station = { include: { city: true } } as const;
const transportInclude = { include: { origin: station, destination: station } } as const;
const approveOptionInclude = {
    changes: { include: { transport: transportInclude, planItem: { include: { transport: transportInclude } } } },
    disruption: {
        include: {
            planItem: {
                include: {
                    transport: transportInclude,
                    plan: { select: { id: true, userId: true, status: true } },
                },
            },
        },
    },
} as const;

const invalidStatus = () => new AppError("INVALID_STATUS", "Pilihan perbaikan ini sudah tidak berlaku.");
const optionExpired = () =>
    new AppError("OPTION_EXPIRED", "Waktu tahan 15 menit sudah lewat. Susun pilihan perbaikan baru.");

export async function approveRepair(userId: string, optionId: string, request: PinRequest): Promise<Plan> {
    if (!isUuid(optionId)) throw new AppError("NOT_FOUND", "Pilihan perbaikan tidak ditemukan.");

    const preview = await db.repairOption.findFirst({
        where: { id: optionId, disruption: { planItem: { plan: { userId } } } },
        include: approveOptionInclude,
    });
    if (!preview) throw new AppError("NOT_FOUND", "Pilihan perbaikan tidak ditemukan.");
    if (
        preview.status !== "PROPOSED" ||
        preview.disruption.status !== "OPEN" ||
        preview.disruption.planItem.plan.status !== "DISRUPTED"
    ) {
        throw invalidStatus();
    }
    if (preview.expiresAt <= serverNow()) throw optionExpired();

    // Cek PIN di luar transaksi persetujuan agar hitungan salah tetap tersimpan saat transaksi dibatalkan
    await verifyPin(userId, request.pin);

    return db.$transaction(async (tx) => {
        const now = serverNow();
        const current = await tx.repairOption.findFirst({
            where: { id: optionId, disruption: { planItem: { plan: { userId } } } },
            include: approveOptionInclude,
        });
        if (!current) throw new AppError("NOT_FOUND", "Pilihan perbaikan tidak ditemukan.");
        if (
            current.status !== "PROPOSED" ||
            current.disruption.status !== "OPEN" ||
            current.disruption.planItem.plan.status !== "DISRUPTED"
        ) {
            throw invalidStatus();
        }
        if (current.expiresAt <= now) throw optionExpired();

        const { count: optionLocked } = await tx.repairOption.updateMany({
            where: { id: optionId, status: "PROPOSED", expiresAt: { gt: now } },
            data: { status: "APPROVED" },
        });
        if (!optionLocked) {
            const latest = await tx.repairOption.findUnique({
                where: { id: optionId },
                select: { status: true, expiresAt: true },
            });
            if (latest?.status === "PROPOSED" && latest.expiresAt <= now) throw optionExpired();
            throw invalidStatus();
        }

        const { count: disruptionLocked } = await tx.disruption.updateMany({
            where: { id: current.disruptionId, status: "OPEN" },
            data: { status: "RESOLVED" },
        });
        if (!disruptionLocked) throw invalidStatus();

        await tx.repairOption.updateMany({
            where: { disruptionId: current.disruptionId, id: { not: optionId }, status: "PROPOSED" },
            data: { status: "REJECTED" },
        });

        const planId = current.disruption.planItem.plan.id;

        for (const change of current.changes) {
            if (change.action === "REPLACE" && change.transport) {
                const startAt = change.startAt ?? change.transport.departAt;
                const endAt = change.endAt ?? change.transport.arriveAt;
                await takeStock(
                    tx,
                    { transport: change.transport, room: null, quantity: change.planItem.quantity, startAt, endAt },
                    current.disruptionId,
                );
                await tx.planItem.update({ where: { id: change.planItemId }, data: { status: "REPLACED" } });
                const created = await tx.planItem.create({
                    data: {
                        planId,
                        dependsOnItemId: change.planItem.dependsOnItemId,
                        type: "TRANSPORT",
                        transportId: change.transport.id,
                        startAt,
                        endAt,
                        quantity: change.planItem.quantity,
                        price: change.newPrice,
                        status: "ACTIVE",
                        statusReason: null,
                        bookingCode: bookingCode(),
                    },
                    select: { id: true },
                });
                await tx.planItem.updateMany({
                    where: { planId, dependsOnItemId: change.planItemId },
                    data: { dependsOnItemId: created.id },
                });
            } else if (change.action === "UPDATE") {
                await tx.planItem.update({
                    where: { id: change.planItemId },
                    data: {
                        startAt: change.startAt ?? change.planItem.startAt,
                        endAt: change.endAt ?? change.planItem.endAt,
                        price: change.newPrice + change.fee,
                        status: "ACTIVE",
                        statusReason: null,
                    },
                });
            }
        }

        const sourceItem = current.disruption.planItem;
        const sourceReplaced = current.changes.some(
            (change) => change.action === "REPLACE" && change.planItemId === sourceItem.id,
        );
        if (!sourceReplaced && current.disruption.type === "DELAYED") {
            const delayMs = (current.disruption.delayMinutes ?? 0) * MINUTE_MS;
            await tx.planItem.update({
                where: { id: sourceItem.id },
                data: {
                    startAt: new Date(sourceItem.startAt.getTime() + delayMs),
                    endAt: new Date(sourceItem.endAt.getTime() + delayMs),
                    status: "ACTIVE",
                    statusReason: null,
                },
            });
        }

        await tx.planItem.updateMany({
            where: { planId, status: "AFFECTED" },
            data: { status: "ACTIVE", statusReason: null },
        });

        if (current.priceDiff > 0) {
            await takeBalance(tx, userId, current.priceDiff);
            await tx.payment.create({
                data: { planId, repairOptionId: optionId, type: "PAYMENT", amount: current.priceDiff },
            });
        } else if (current.priceDiff < 0) {
            await tx.profile.update({
                where: { id: userId },
                data: { balance: { increment: -current.priceDiff } },
            });
            await tx.payment.create({
                data: { planId, repairOptionId: optionId, type: "REFUND", amount: -current.priceDiff },
            });
        }

        const replaced = current.changes.find((change) => change.action === "REPLACE" && change.transport);
        const message = replaced?.transport
            ? `Perbaikan disetujui: ${replaced.planItem.transport?.code ?? "Transportasi"} diganti ${
                  replaced.transport.mode === "TRAIN" ? replaced.transport.code : replaced.transport.operator
              }`
            : "Perbaikan disetujui: lanjutkan perjalanan dengan jadwal baru";

        const updated = await tx.plan.update({
            where: { id: planId },
            data: { status: "ACTIVE", events: { create: { actor: "USER", message } } },
            include: planInclude,
        });
        return toPlan(updated);
    });
}
