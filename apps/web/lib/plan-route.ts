// Rute kota satu rencana untuk peta, judul, dan tiket, serta pengelompokan kota per pulau.
import type { City, Plan } from "@buywaee/contracts";

// Nama kota berurutan, mis. ["Jakarta", "Malang", "Denpasar", "Jakarta"]. Transportasi yang sudah diganti dilewati.
export function planCities({ items, from, to }: Pick<Plan, "items" | "from" | "to">): string[] {
  const trips = items.filter(({ type, status }) => type === "TRANSPORT" && status !== "REPLACED");
  if (trips.length === 0) return [from, to];
  return [trips[0].fromCity ?? from, ...trips.map(({ city }) => city)];
}

// "JKT ⇄ YOG" untuk pulang pergi, "JKT → MLG → DPS → JKT" untuk beberapa kota
export function routeCodes(codes: string[]): string {
  const isRoundTrip = codes.length === 3 && codes[0] === codes[2];
  return isRoundTrip ? `${codes[0]} ⇄ ${codes[1]}` : codes.join(" → ");
}

export function cityCode(cities: City[], name: string): string {
  return cities.find((city) => city.name === name)?.code ?? name.slice(0, 3).toUpperCase();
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
