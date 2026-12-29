// Halaman Cari dan Pesan katalog transportasi, hotel, dan tempat wisata tanpa AI.
import { Suspense } from "react";
import { ManualSearchView } from "@/components/search/manual-search-view";
import { Skeleton } from "@/components/ui/skeleton";

export default function SearchPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[520px] w-full" />}>
      <ManualSearchView />
    </Suspense>
  );
}
