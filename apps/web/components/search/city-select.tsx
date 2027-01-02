// Pilihan kota yang dikelompokkan per pulau, dipakai formulir rencana dan pencarian manual.
"use client";

import { SelectField } from "@/components/ui/input";
import { useSession } from "@/hooks/use-session";
import { groupByIsland } from "@/lib/plan-route";

interface CitySelectProps {
  id: string;
  label: string;
  value: string;
  onChange: (cityId: string) => void;
  exclude?: string | string[]; // kota yang tidak bisa dipilih, mis. kota sebelum/sesudah
}

export function CitySelect({ id, label, value, onChange, exclude }: CitySelectProps) {
  const { cities } = useSession();
  const excluded = new Set(Array.isArray(exclude) ? exclude : exclude ? [exclude] : []);

  return (
    <SelectField id={id} label={label} value={value} onChange={(event) => onChange(event.target.value)}>
      {cities.length === 0 ? (
        <option value={value}>Memuat kota…</option>
      ) : (
        groupByIsland(cities).map(([island, members]) => (
          <optgroup key={island} label={island}>
            {members.map((city) => (
              <option key={city.id} value={city.id} disabled={excluded.has(city.id)}>
                {city.name}
              </option>
            ))}
          </optgroup>
        ))
      )}
    </SelectField>
  );
}
