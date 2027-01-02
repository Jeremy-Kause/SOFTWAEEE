// Pembagian tiket per orang. Hotel dipesan per kamar, jadi satu tiket untuk semua tamu.
import type { Plan, PlanItem } from "@buywaee/contracts";

type Passenger = Plan["passengers"][number];

const SEAT_AGE = 3; // di bawah ini gratis dan dipangku (Docs/ERD.md, aturan 1)

// Satu isi per tiket, pemiliknya lebih dulu
export function ticketHolders(type: PlanItem["type"], passengers: Passenger[]): Passenger[][] {
  if (type === "HOTEL" || passengers.length === 0) return [passengers];
  const seated = passengers.filter(({ age }) => age >= SEAT_AGE);
  const babies = passengers.filter(({ age }) => age < SEAT_AGE);
  const adult = Math.max(0, seated.findIndex(({ age }) => age >= 18));
  return seated.map((passenger, i) => (i === adult ? [passenger, ...babies] : [passenger]));
}
