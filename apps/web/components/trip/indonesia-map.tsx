// Lapisan dasar peta Indonesia: garis pulau yang disederhanakan.
import { ISLAND_PATHS } from "@/lib/indonesia-map";

export function IndonesiaMap() {
  return ISLAND_PATHS.map((path) => (
    <path key={path} d={path} className="fill-background stroke-coast" strokeWidth={1} vectorEffect="non-scaling-stroke" />
  ));
}
