// Simulasikan gangguan pada transportasi rencana ACTIVE lalu tandai pesanan terdampak (Docs/API.md, endpoint 19).
import type { DisruptRequest, Plan } from "@buywaee/contracts";
import { db } from "@buywaee/db";
import { isUuid } from "../clock";
import { AppError } from "../errors";
import { markAffected } from "../guard/mark-affected";
import { planInclude } from "../plans/get-plan";
import { toPlan } from "../plans/to-plan";

const MODE_LABEL = { TRAIN: "Kereta", BUS: "Bus", PLANE: "Pesawat" } as const;

export async function disruptPlan(userId: string, request: DisruptRequest): Promise<Plan> {
  const { itemId, type, delayMinutes } = request;
  const delay = type === "DELAYED" ? (delayMinutes ?? null) : null;

  const plan = isUuid(itemId)
    ? await db.plan.findFirst({ where: { userId, items: { some: { id: itemId } } }, include: planInclude })
    : null;
  if (!plan) throw new AppError("NOT_FOUND", "Pesanan tidak ditemukan.");
  if (plan.status !== "ACTIVE") {
    throw new AppError("INVALID_STATUS", "Gangguan hanya bisa disimulasikan pada rencana yang aktif.");
  }

  const guardItems = plan.items.map((item) => {
    const city = item.transport?.destination.city ?? item.room?.hotel.city ?? item.attraction?.city;
    return { ...item, utcOffset: city?.utcOffset ?? 7 };
  });
  const marks = markAffected(guardItems, { itemId, type, delayMinutes: delay });

  const transport = plan.items.find((item) => item.id === itemId)!.transport!;
  const label = `${MODE_LABEL[transport.mode]} ${transport.code}`;
  const reason =
    type === "CANCELED"
      ? `${label} dibatalkan karena gangguan operasional.`
      : `${label} terlambat ${delay} menit karena gangguan operasional.`;

  const updated = await db.$transaction(async (tx) => {
    // Kunci status lebih dulu supaya dua klik simulasi tidak membuat dua gangguan terbuka
    const { count } = await tx.plan.updateMany({
      where: { id: plan.id, userId, status: "ACTIVE" },
      data: { status: "DISRUPTED" },
    });
    if (!count) throw new AppError("INVALID_STATUS", "Gangguan hanya bisa disimulasikan pada rencana yang aktif.");

    for (const mark of marks) {
      await tx.planItem.update({
        where: { id: mark.id },
        data: { status: mark.status, statusReason: mark.statusReason },
      });
    }
    await tx.disruption.create({
      data: { planItemId: itemId, type, delayMinutes: delay, reason, status: "OPEN" },
    });
    return tx.plan.update({
      where: { id: plan.id },
      data: { events: { create: { actor: "SYSTEM", message: reason } } },
      include: planInclude,
    });
  }, { timeout: 20_000 });

  return toPlan(updated);
}
