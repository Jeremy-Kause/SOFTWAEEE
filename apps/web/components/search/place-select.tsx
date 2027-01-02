// Pilihan stasiun, bandara, atau terminal. Isinya hanya tempat yang benar-benar dilayani moda itu.
"use client";

import { Label } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cityName, ISLANDS, STATIONS, type Station, type TravelMode } from "@/lib/stations";

export const ANY_STATION: Record<TravelMode, string> = {
  TRAIN: "Semua stasiun",
  PLANE: "Semua bandara",
  BUS: "Semua terminal dan pool",
};

interface PlaceSelectProps {
  id: string;
  label: string;
  mode: TravelMode;
  cities: string[]; // ID kota yang bisa dipilih
  city: string;
  station: string | null; // null berarti semua stasiun di kota itu
  onChange: (city: string, station: string | null) => void;
}

// Nama kota di atas, stasiun dan kodenya di bawah
function Place({ city, station, mode }: { city: string; station?: Station; mode: TravelMode }) {
  return (
    <span className="block min-w-0 leading-tight">
      <span className="block truncate font-semibold">{cityName(city)}</span>
      <span className="block truncate text-sm text-muted-foreground">
        {station ? (station.code ? `${station.code}, ${station.name}` : station.name) : ANY_STATION[mode]}
      </span>
    </span>
  );
}

export function PlaceSelect({ id, label, mode, cities, city, station, onChange }: PlaceSelectProps) {
  const stationsOf = (cityId: string) => STATIONS[mode][cityId] ?? [];
  const isAvailable = cities.includes(city);
  const own = stationsOf(city);
  const selected = own.find(({ name }) => name === station) ?? (own.length === 1 ? own[0] : undefined);

  return (
    <div className="min-w-0 space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select
        value={isAvailable ? `${city}|${station ?? ""}` : ""}
        onValueChange={(value) => {
          const [nextCity, nextStation] = value.split("|");
          onChange(nextCity, nextStation || null);
        }}
      >
        <SelectTrigger id={id} className="min-h-15">
          <SelectValue placeholder="Pilih kota">
            {isAvailable ? <Place city={city} station={selected} mode={mode} /> : null}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {ISLANDS.map(({ name, cities: members }) => {
            const offered = members.filter((member) => cities.includes(member.id));
            return offered.length ? (
              <SelectGroup key={name}>
                <SelectLabel>{name}</SelectLabel>
                {offered.flatMap((member) => {
                  const stations = stationsOf(member.id);
                  const only = stations.length === 1 ? stations[0] : undefined;
                  return [
                    <SelectItem key={member.id} value={`${member.id}|`} textValue={member.name}>
                      <Place city={member.id} station={only} mode={mode} />
                    </SelectItem>,
                    ...(only ? [] : stations).map((option) => (
                      <SelectItem key={option.name} value={`${member.id}|${option.name}`} textValue={option.name}>
                        <Place city={member.id} station={option} mode={mode} />
                      </SelectItem>
                    )),
                  ];
                })}
              </SelectGroup>
            ) : null;
          })}
        </SelectContent>
      </Select>
    </div>
  );
}
