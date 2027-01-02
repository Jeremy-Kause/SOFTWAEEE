// Halaman katalog: /search/trains, /search/flights, /search/buses, /search/hotels, dan /search/attractions.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ManualSearchView } from "@/components/search/manual-search-view";
import { CATALOG_KINDS, isCatalogKind, KIND_LABEL } from "@/lib/catalog-kinds";

export const generateStaticParams = () => CATALOG_KINDS.map((kind) => ({ kind }));

export async function generateMetadata({ params }: PageProps<"/search/[kind]">): Promise<Metadata> {
  const { kind } = await params;
  return { title: isCatalogKind(kind) ? KIND_LABEL[kind] : "Katalog" };
}

export default async function CatalogPage({ params }: PageProps<"/search/[kind]">) {
  const { kind } = await params;
  if (!isCatalogKind(kind)) notFound();
  return <ManualSearchView key={kind} kind={kind} />;
}
