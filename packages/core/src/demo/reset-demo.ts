// Hapus rencana akun ini, kembalikan stok dan saldo, lalu buat ulang rencana contoh (Docs/API.md, endpoint 20).
import type { PlanRef } from "@buywaee/contracts";
import { db } from "@buywaee/db";
import { createSamplePlan, DEMO_BALANCE, sampleFamilyFor } from "@buywaee/db/sample-plan";
import { returnStock } from "../payments/stock";

export async function resetDemo(userId: string): Promise<PlanRef> {
  const planId = await db.$transaction(
    async (tx) => {
      // Kunci baris profil lebih dulu supaya dua klik reset bersamaan tidak mengembalikan stok dua kali
      const profile = await tx.profile.update({
        where: { id: userId },
        data: { balance: DEMO_BALANCE, pinAttempts: 0, pinLockedUntil: null },
        select: { fullName: true },
      });

      const existing = await tx.plan.findMany({ where: { userId }, include: { items: true } });
      for (const plan of existing) {
        if (plan.status === "DRAFT") continue;
        for (const item of plan.items) {
          if (item.status === "REPLACED" || item.status === "CANCELED") continue;
          await returnStock(tx, item);
        }
      }

      // Hapus chats dulu karena chats.planId tidak memakai onDelete: Cascade
      await tx.chat.deleteMany({ where: { userId } });

      const planIds = existing.map((plan) => plan.id);
      if (planIds.length) {
        await tx.payment.deleteMany({ where: { planId: { in: planIds } } });
        await tx.planItem.updateMany({ where: { planId: { in: planIds } }, data: { dependsOnItemId: null } });
        await tx.plan.deleteMany({ where: { id: { in: planIds } } });
      }

      const { family, index } = sampleFamilyFor(profile.fullName);
      return createSamplePlan(tx, userId, family, index);
    },
    { timeout: 20_000 },
  );

  return { planId };
}
