// Halaman Konfirmasi dengan PIN: bayar rencana, setujui perbaikan, atau kembalikan dana.
import type { Metadata } from "next";
import { Suspense } from "react";
import { ConfirmView } from "@/components/confirm/confirm-view";
import { PlanLoading } from "@/components/trip/plan-status-page";

export const metadata: Metadata = { title: "Konfirmasi" };

export default async function ConfirmPage({ params }: PageProps<"/trips/[planId]/confirm">) {
  const { planId } = await params;
  return (
    <Suspense fallback={<PlanLoading />}>
      <ConfirmView planId={planId} />
    </Suspense>
  );
}
