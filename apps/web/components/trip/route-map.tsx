// Pilih peta yang sesuai rutenya: peta Jawa untuk satu tujuan di Jawa, peta Indonesia untuk rute lainnya.
"use client";

import type { Plan } from "@buywaee/contracts";
import { IndonesiaMap } from "@/components/trip/indonesia-map";
import { JavaCorridorMap } from "@/components/trip/java-corridor-map";
import { useSession } from "@/hooks/use-session";
import { JAVA_HUBS } from "@/lib/artwork";

interface RouteMapProps {
  cities: string[]; // nama kota berurutan, termasuk kota asal
  status: Plan["status"];
  departAt?: string;
  arriveAt?: string;
  disruptedLeg?: { from: string; to: string } | null;
  replacementMode?: "TRAIN" | "BUS" | "PLANE" | null;
  replacementLabel?: string | null;
  onSelectHub?: (cityId: string) => void;
  compact?: boolean;
}

export function RouteMap({ cities: names, disruptedLeg, replacementMode, ...props }: RouteMapProps) {
  const { cities } = useSession();
  const isJavaRoundTrip = new Set(names).size <= 2 && names.every((name) => name.toLowerCase() in JAVA_HUBS);

  if (isJavaRoundTrip) {
    return (
      <JavaCorridorMap fromCity={names[0]} toCity={names[1] ?? names[0]} replacementMode={replacementMode} {...props} />
    );
  }

  const route = names.flatMap((name) => cities.find((city) => city.name === name) ?? []);
  return <IndonesiaMap allCities={cities} route={route} disruptedLeg={disruptedLeg} {...props} />;
}
