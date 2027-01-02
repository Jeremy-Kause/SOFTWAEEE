// Rute kota satu rencana untuk peta dan judul, serta pengelompokan kota per pulau.
import type { City, Plan } from "@buywaee/contracts";
import { formatDuration } from "@/lib/format";
import type { TravelMode } from "@/lib/stations";

// Nama kota berurutan, mis. ["Jakarta", "Malang", "Denpasar", "Jakarta"]. Transportasi yang sudah diganti dilewati.
export function planCities({ items, from, to }: Pick<Plan, "items" | "from" | "to">): string[] {
  const trips = items.filter(({ type, status }) => type === "TRANSPORT" && status !== "REPLACED");
  if (trips.length === 0) return [from, to];
  return [trips[0].fromCity ?? from, ...trips.map(({ city }) => city)];
}

export interface MapLeg {
  from: string; // nama kota
  to: string;
  mode: TravelMode;
  tone: "primary" | "soft" | "canceled"; // soft: perjalanan pulang
  label: string;
}

// Garis rute di peta dari transportasi yang masih berlaku
export function mapLegs({ items, disruption }: Pick<Plan, "items"> & Partial<Pick<Plan, "disruption">>): MapLeg[] {
  const rides = items.filter(({ type, status }) => type === "TRANSPORT" && status !== "REPLACED" && status !== "CANCELED");
  const origin = rides[0]?.fromCity;
  return rides.map(({ id, fromCity, city, mode, startAt, endAt }, i) => {
    const isReturn = i > 0 && i === rides.length - 1 && city === origin;
    const isCanceled = disruption?.type === "CANCELED" && disruption.itemId === id;
    const duration = formatDuration(startAt, endAt);
    const direction = rides.length === 2 && rides[1].city === origin ? (isReturn ? "Pulang, " : "Pergi, ") : "";
    return {
      from: fromCity ?? "",
      to: city,
      mode: mode ?? "TRAIN",
      tone: isCanceled ? "canceled" : isReturn ? "soft" : "primary",
      label: `${direction}${duration}`,
    };
  });
}

export function cityId(cities: City[], name: string): string {
  return cities.find((city) => city.name === name)?.id ?? name.toLowerCase();
}

// Pulau dengan kota terbanyak lebih dulu
export function groupByIsland(cities: City[]): [island: string, cities: City[]][] {
  const islands = new Map<string, City[]>();
  for (const city of cities) islands.set(city.island, [...(islands.get(city.island) ?? []), city]);
  return [...islands].sort(([, a], [, b]) => b.length - a.length);
}
