// Isian penumpang di halaman Konfirmasi. Usia anak mengikuti rencana, karena menentukan harga yang disetujui.
import type { Plan } from "@buywaee/contracts";
import type { DemoAccountMeta } from "@/lib/demo-accounts";

const ADULT_AGE = 18;

export interface PassengerDraft {
  fullName: string;
  age: string;
  isChild: boolean;
}

export function defaultPassengers(
  { adults, childAges }: Pick<Plan, "adults" | "childAges">,
  family: DemoAccountMeta["family"],
): PassengerDraft[] {
  const grownUps = family.filter(({ age }) => age >= ADULT_AGE);
  const children = family.filter(({ age }) => age < ADULT_AGE);
  return [
    ...Array.from({ length: adults }, (_, i) => ({
      fullName: grownUps[i]?.fullName ?? "",
      age: String(grownUps[i]?.age ?? ""),
      isChild: false,
    })),
    ...childAges.map((age) => {
      const match = children.findIndex((child) => child.age === age);
      const [child] = match < 0 ? [] : children.splice(match, 1);
      return { fullName: child?.fullName ?? "", age: String(age), isChild: true };
    }),
  ];
}

// Satu pesan per penumpang, null kalau sudah benar
export const passengerErrors = (passengers: PassengerDraft[]): (string | null)[] =>
  passengers.map(({ fullName, age, isChild }) => {
    if (!fullName.trim()) return "Isi nama penumpang.";
    return isChild || (/^\d{1,3}$/.test(age) && Number(age) >= ADULT_AGE && Number(age) <= 120)
      ? null
      : "Usia dewasa minimal 18 tahun.";
  });
