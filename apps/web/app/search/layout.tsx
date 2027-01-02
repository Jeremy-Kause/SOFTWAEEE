// Draf pilihan sendiri dibagi ke semua halaman katalog, jadi tidak hilang saat berpindah dari kereta ke hotel.
import { Suspense, type ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { TripDraftProvider } from "@/lib/trip-draft-context";

export default function SearchLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<Skeleton className="m-6 h-96" />}>
      <TripDraftProvider>{children}</TripDraftProvider>
    </Suspense>
  );
}
