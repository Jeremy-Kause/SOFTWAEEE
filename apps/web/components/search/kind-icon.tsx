// Ikon untuk lima jenis katalog.
import { BusIcon, HotelIcon, PlaneIcon, TicketIcon, TrainIcon } from "@/components/ui/icons";
import type { CatalogKind } from "@/lib/catalog-kinds";

const ICONS = { trains: TrainIcon, flights: PlaneIcon, buses: BusIcon, hotels: HotelIcon, attractions: TicketIcon };

export function KindIcon({ kind, ...props }: { kind: CatalogKind; size?: number; className?: string }) {
  const Icon = ICONS[kind];
  return <Icon {...props} />;
}
