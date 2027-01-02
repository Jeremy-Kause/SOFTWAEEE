// Halaman Asisten AI untuk menyusun rencana lewat percakapan atau formulir.
import type { Metadata } from "next";
import { Suspense } from "react";
import { PlanBuilderView } from "@/components/plan/plan-builder-view";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Asisten AI" };

export default function NewPlanPage() {
  return (
    <Suspense fallback={<Skeleton className="m-4 flex-1" />}>
      <PlanBuilderView />
    </Suspense>
  );
}
