// Isian pencarian kereta, pesawat, atau bus. Sebutan dan pilihan tempatnya mengikuti moda.
"use client";

import { PeoplePicker } from "@/components/search/people-picker";
import { PlaceSelect } from "@/components/search/place-select";
import { SwapIcon } from "@/components/ui/icons";
import { InputField } from "@/components/ui/input";
import { Tabs } from "@/components/ui/tabs";
import { useTripDraft } from "@/hooks/use-trip-draft";
import { formatDay } from "@/lib/format";
import { CATALOG_DATES, citiesWith, reachableFrom, type TravelMode } from "@/lib/stations";
import { moveStart } from "@/lib/trip-draft";

const LABELS: Record<TravelMode, { from: string; to: string; people: string }> = {
  TRAIN: { from: "Dari stasiun", to: "Ke stasiun", people: "Penumpang" },
  PLANE: { from: "Dari bandara", to: "Ke bandara", people: "Penumpang" },
  BUS: { from: "Naik di", to: "Turun di", people: "Jumlah kursi" },
};

// Stasiun yang dipilih di kota asal dan tujuan; null berarti semua
export interface StationChoice {
  from: string | null;
  to: string | null;
}

interface TransportSearchFormProps {
  mode: TravelMode;
  stations: StationChoice;
  onStationsChange: (stations: StationChoice) => void;
}

export function TransportSearchForm({ mode, stations, onStationsChange }: TransportSearchFormProps) {
  const { draft, change, changeRoute } = useTripDraft();
  const { from, to, roundTrip, startDate, endDate, adults, childAges } = draft;
  const labels = LABELS[mode];
  const destinations = reachableFrom(mode, from);

  const setFrom = (city: string, station: string | null) => {
    onStationsChange({ from: station, to: stations.to });
    if (city !== from) changeRoute(city, to === city ? from : to);
  };
  const setTo = (city: string, station: string | null) => {
    onStationsChange({ from: stations.from, to: station });
    if (city !== to) changeRoute(from, city);
  };

  return (
    <div className="space-y-4">
      <Tabs
        ariaLabel="Jenis perjalanan"
        value={roundTrip ? "ROUND" : "ONE_WAY"}
        onChange={(value) =>
          change({
            ...draft,
            roundTrip: value === "ROUND",
            picks: value === "ROUND" ? draft.picks : draft.picks.filter(({ kind }) => kind !== "RETURN"),
          })
        }
        options={[
          { value: "ROUND", label: "Pulang pergi" },
          { value: "ONE_WAY", label: "Sekali jalan" },
        ]}
        className="sm:w-80"
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,2.6fr)_minmax(0,2fr)_minmax(0,1.1fr)]">
        <div className="relative grid gap-4 sm:grid-cols-2 sm:gap-10">
          <PlaceSelect
            id="asal"
            label={labels.from}
            mode={mode}
            cities={citiesWith(mode)}
            city={from}
            station={stations.from}
            onChange={setFrom}
          />
          <button
            type="button"
            aria-label="Tukar asal dan tujuan"
            onClick={() => {
              onStationsChange({ from: stations.to, to: stations.from });
              changeRoute(to, from);
            }}
            className="absolute right-3 bottom-[4.9rem] z-10 flex size-11 items-center justify-center rounded-full border border-primary bg-background text-primary hover:bg-muted sm:right-auto sm:bottom-2 sm:left-1/2 sm:-translate-x-1/2 max-sm:translate-y-1/2 max-sm:rotate-90"
          >
            <SwapIcon size={20} />
          </button>
          <PlaceSelect
            id="tujuan"
            label={labels.to}
            mode={mode}
            cities={destinations}
            city={to}
            station={stations.to}
            onChange={setTo}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <InputField
            id="berangkat"
            label={`Berangkat, ${formatDay(startDate).split(",")[0]}`}
            type="date"
            required
            min={CATALOG_DATES.first}
            max={CATALOG_DATES.last}
            value={startDate}
            onChange={(event) => event.target.value && change(moveStart(draft, event.target.value))}
            className="min-h-15"
          />
          {roundTrip ? (
            <InputField
              id="pulang"
              label={`Pulang, ${formatDay(endDate).split(",")[0]}`}
              type="date"
              required
              min={startDate}
              max={CATALOG_DATES.last}
              value={endDate}
              onChange={(event) => event.target.value && change({ ...draft, endDate: event.target.value })}
              className="min-h-15"
            />
          ) : null}
        </div>

        <PeoplePicker
          id="penumpang"
          label={labels.people}
          adults={adults}
          childAges={childAges}
          onChange={(people) => change({ ...draft, ...people })}
        />
      </div>
    </div>
  );
}
