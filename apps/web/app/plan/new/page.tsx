// Halaman Buat Rencana untuk menyusun 1 bundle perjalanan keluarga bersama agen AI.
import { Suspense } from "react";
import { PlanBuilderView } from "@/components/plan/plan-builder-view";
import { Skeleton } from "@/components/ui/skeleton";

export default function NewPlanPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[520px] w-full" />}>
      <PlanBuilderView />
    </Suspense>
  );
}
