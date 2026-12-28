// Halaman Konfirmasi & PIN untuk pembayaran bundle, perubahan perbaikan, dan refund.
import { Suspense } from "react";
import { ConfirmView } from "@/components/confirm/confirm-view";
import { Skeleton } from "@/components/ui/skeleton";

export default async function ConfirmPage({ params }: PageProps<"/trips/[planId]/confirm">) {
  const { planId } = await params;
  return (
    <Suspense fallback={<Skeleton className="h-[520px] w-full" />}>
      <ConfirmView planId={planId} />
    </Suspense>
  );
}
