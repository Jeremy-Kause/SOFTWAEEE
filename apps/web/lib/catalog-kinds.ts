// Lima jenis katalog beserta alamat halamannya (/search/<jenis>), sebutannya, dan moda transportasinya.
import { modesBetween, type TravelMode } from "@/lib/stations";

export const CATALOG_KINDS = ["trains", "flights", "buses", "hotels", "attractions"] as const;
export type CatalogKind = (typeof CATALOG_KINDS)[number];

export const KIND_LABEL: Record<CatalogKind, string> = {
  trains: "Kereta",
  flights: "Pesawat",
  buses: "Bus",
  hotels: "Hotel",
  attractions: "Wisata",
};

export const KIND_MODE: Partial<Record<CatalogKind, TravelMode>> = { trains: "TRAIN", flights: "PLANE", buses: "BUS" };
export const MODE_KIND: Record<TravelMode, CatalogKind> = { TRAIN: "trains", PLANE: "flights", BUS: "buses" };

export const isCatalogKind = (value: string): value is CatalogKind =>
  (CATALOG_KINDS as readonly string[]).includes(value);

// Kota asal awal: Jakarta, kecuali kalau tujuannya Jakarta
export const defaultOrigin = (to: string) => (to === "jakarta" ? "yogyakarta" : "jakarta");

// Katalog pertama untuk satu kota tujuan: moda yang benar-benar ada dari kota asal awal
export const kindForCity = (to: string): CatalogKind => {
  const [mode] = modesBetween(defaultOrigin(to), to);
  return mode ? MODE_KIND[mode] : "hotels";
};
