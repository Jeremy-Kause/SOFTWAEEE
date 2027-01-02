// Halaman katalog untuk satu jenis, atau pencarian pengganti kalau datang dari halaman Perbaikan.
"use client";

import { useSearchParams } from "next/navigation";
import { AttractionCatalog } from "@/components/search/attraction-catalog";
import { HotelCatalog } from "@/components/search/hotel-catalog";
import { ReplacementCatalog } from "@/components/search/replacement-catalog";
import { TransportCatalog } from "@/components/search/transport-catalog";
import { KIND_MODE, type CatalogKind } from "@/lib/catalog-kinds";

export function ManualSearchView({ kind }: { kind: CatalogKind }) {
  const replaceFor = useSearchParams().get("replaceFor");
  const mode = KIND_MODE[kind];

  if (mode) return replaceFor ? <ReplacementCatalog mode={mode} planId={replaceFor} /> : <TransportCatalog mode={mode} />;
  return kind === "hotels" ? <HotelCatalog /> : <AttractionCatalog />;
}
