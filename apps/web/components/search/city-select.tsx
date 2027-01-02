// Pilihan kota yang dikelompokkan per pulau, untuk hotel, wisata, dan formulir rencana.
"use client";

import { Label } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSession } from "@/hooks/use-session";
import { cityName } from "@/lib/stations";
import { groupByIsland } from "@/lib/plan-route";

interface CitySelectProps {
  id: string;
  label: string;
  value: string;
  onChange: (cityId: string) => void;
  exclude?: (string | undefined)[]; // kota yang tidak bisa dipilih, mis. kota sebelum dan sesudahnya
}

export function CitySelect({ id, label, value, onChange, exclude = [] }: CitySelectProps) {
  const { cities } = useSession();

  return (
    <div className="min-w-0 space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} className="min-h-15 font-semibold">
          <SelectValue>{cityName(value)}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {groupByIsland(cities).map(([island, members]) => (
            <SelectGroup key={island}>
              <SelectLabel>{island}</SelectLabel>
              {members.map((city) => (
                <SelectItem key={city.id} value={city.id} disabled={exclude.includes(city.id)}>
                  {city.name}
                </SelectItem>
              ))}
            </SelectGroup>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
