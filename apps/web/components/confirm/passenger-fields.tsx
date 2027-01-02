// Nama penumpang dan usia dewasa. Usia anak sudah ditentukan saat rencana disusun.
"use client";

import { InputField } from "@/components/ui/input";
import type { PassengerDraft } from "@/lib/passengers";

interface PassengerFieldsProps {
  passengers: PassengerDraft[];
  errors: (string | null)[];
  onChange: (passengers: PassengerDraft[]) => void;
}

export const passengerFieldId = (index: number) => `penumpang-${index}`;

export function PassengerFields({ passengers, errors, onChange }: PassengerFieldsProps) {
  const edit = (index: number, change: Partial<PassengerDraft>) =>
    onChange(passengers.map((passenger, i) => (i === index ? { ...passenger, ...change } : passenger)));

  return (
    <section aria-labelledby="judul-penumpang">
      <h2 id="judul-penumpang" className="title-md mb-4">
        Penumpang
      </h2>
      <ul className="space-y-4">
        {passengers.map(({ fullName, age, isChild }, index) => (
          <li key={index} className={isChild ? undefined : "grid grid-cols-[minmax(0,1fr)_6rem] gap-3"}>
            <InputField
              id={passengerFieldId(index)}
              label={isChild ? `Nama anak, ${age} tahun` : `Nama dewasa ${index + 1}`}
              autoComplete="off"
              maxLength={100}
              value={fullName}
              error={errors[index] ?? undefined}
              onChange={(event) => edit(index, { fullName: event.target.value })}
            />
            {isChild ? null : (
              <InputField
                id={`usia-${index}`}
                label="Usia"
                inputMode="numeric"
                autoComplete="off"
                value={age}
                onChange={(event) => edit(index, { age: event.target.value.replace(/\D/g, "").slice(0, 3) })}
              />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
