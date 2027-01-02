// Kelompok di Perjalanan saya dan aturan rencana mana yang boleh dihapus.
import type { PlanSummary } from "@buywaee/contracts";

export type TripGroup = "DRAFT" | "APPROVED" | "FINISHED";

export function groupTrips(plans: PlanSummary[]): Record<TripGroup, PlanSummary[]> {
  const approved = plans.filter(({ status, isFinished }) => status !== "DRAFT" && !isFinished);
  return {
    DRAFT: plans.filter(({ status }) => status === "DRAFT"),
    // Yang terganggu perlu ditangani lebih dulu, lalu yang paling dekat berangkat
    APPROVED: approved.sort(
      (a, b) =>
        Number(b.status === "DISRUPTED") - Number(a.status === "DISRUPTED") || a.startDate.localeCompare(b.startDate),
    ),
    FINISHED: plans.filter(({ isFinished }) => isFinished),
  };
}

// Server tetap memeriksa aturan yang sama (Docs/API.md, endpoint 21)
export const canDelete = ({ status, isFinished }: PlanSummary): boolean => status === "DRAFT" || isFinished;
