// Halaman Perbaikan rencana yang terganggu.
import type { Metadata } from "next";
import { Suspense } from "react";
import { RepairWorkspace } from "@/components/repair/repair-workspace";
import { PlanLoading } from "@/components/trip/plan-status-page";

export const metadata: Metadata = { title: "Perbaikan" };

export default async function RepairPage({ params }: PageProps<"/trips/[planId]/repair">) {
  const { planId } = await params;
  return (
    <Suspense fallback={<PlanLoading />}>
      <RepairWorkspace planId={planId} />
    </Suspense>
  );
}
