// Apa yang sedang disetujui di halaman Konfirmasi, jumlah uangnya, dan kekurangan saldonya.
import type { Plan, PlanItem, RepairOption } from "@buywaee/contracts";

export type Approval =
  | { kind: "PAY" }
  | { kind: "REPAIR"; option: RepairOption }
  | { kind: "REFUND"; canceled: PlanItem };

// mode dan optionId dari alamat halaman. null kalau tidak ada yang perlu disetujui.
export function findApproval(plan: Plan, mode: string | null, optionId: string | null): Approval | null {
  if (plan.status === "DRAFT") return { kind: "PAY" };
  if (plan.status !== "DISRUPTED") return null;
  if (mode === "refund") {
    const canceled = plan.items.find(({ id }) => id === plan.disruption?.itemId);
    return canceled ? { kind: "REFUND", canceled } : null;
  }
  const option = plan.repairOptions.find(({ id }) => id === optionId);
  return option ? { kind: "REPAIR", option } : null;
}

// Yang dipotong dari saldo; minus berarti uangnya kembali
export function amountOf(plan: Plan, approval: Approval): number {
  if (approval.kind === "PAY") return plan.total;
  return approval.kind === "REPAIR" ? approval.option.priceDiff : -approval.canceled.price;
}

// balance kosong berarti saldonya belum dimuat, jadi belum bisa dibilang kurang. Server tetap memeriksanya saat membayar.
export const shortageOf = (amount: number, balance: number | undefined): number =>
  balance === undefined ? 0 : Math.max(0, amount - balance);
