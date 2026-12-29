// Halaman Perbaikan rencana untuk meninjau dampak gangguan dan membandingkan opsi pengganti.
import { Suspense } from "react";
import { RepairWorkspace } from "@/components/repair/repair-workspace";
import { Skeleton } from "@/components/ui/skeleton";

export default async function RepairPage({ params }: PageProps<"/trips/[planId]/repair">) {
  const { planId } = await params;
  return (
    <Suspense fallback={<Skeleton className="h-[520px] w-full" />}>
      <RepairWorkspace planId={planId} />
    </Suspense>
  );
}
