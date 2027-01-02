// Katalog wisata: kota, hari kunjungan, dan jumlah tiket. Yang bentrok dengan jadwal ditandai sebelum dipilih.
"use client";

import type { Attraction } from "@buywaee/contracts";
import { useState } from "react";
import { AttractionCard } from "@/components/search/attraction-card";
import { CatalogLayout } from "@/components/search/catalog-layout";
import { CatalogResults } from "@/components/search/catalog-results";
import { CitySelect } from "@/components/search/city-select";
import { PeoplePicker } from "@/components/search/people-picker";
import { SearchBasketPanel } from "@/components/search/search-basket-panel";
import { VisitDayPicker } from "@/components/search/visit-day-picker";
import { InputField } from "@/components/ui/input";
import { useAttractions } from "@/hooks/use-catalog-search";
import { useTripDraft } from "@/hooks/use-trip-draft";
import { defaultOrigin } from "@/lib/catalog-kinds";
import { defaultVisitDate } from "@/lib/search-helpers";
import { CATALOG_DATES, cityName } from "@/lib/stations";
import { payingPeople, stayDates, visitClash, visitDays, type PickOf } from "@/lib/trip-draft";

export function AttractionCatalog() {
  const { draft, adjusting, change, changeRoute, pick, unpick } = useTripDraft();
  const [chosenDay, setChosenDay] = useState<string | null>(null);
  const people = payingPeople(draft);
  const { checkIn, checkOut } = stayDates(draft);

  // Tanpa transportasi dan hotel, tanggalnya bebas
  const days = visitDays(draft);
  const isOffered = chosenDay !== null && (days.length === 0 || days.includes(chosenDay));
  const date = isOffered ? chosenDay : defaultVisitDate(checkIn, checkOut);

  const results = useAttractions({ city: draft.to, date, people });
  const picked = new Map(
    draft.picks
      .filter((other): other is PickOf<"ATTRACTION"> => other.kind === "ATTRACTION")
      .map((visit) => [visit.item.id, visit.date]),
  );

  const choose = (item: Attraction) => {
    const visit = { kind: "ATTRACTION" as const, item, date, people };
    if (picked.get(item.id) === date) unpick(visit);
    else pick(visit);
  };

  return (
    <CatalogLayout
      kind="attractions"
      lead="Wisata di"
      title={cityName(draft.to)}
      bar={<SearchBasketPanel kind="attractions" />}
      form={
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)_minmax(0,1fr)]">
          <CitySelect
            id="kota"
            label="Kota"
            value={draft.to}
            onChange={(city) => changeRoute(city === draft.from ? defaultOrigin(city) : draft.from, city)}
          />
          {days.length ? (
            <VisitDayPicker draft={draft} days={days} value={date} onChange={setChosenDay} />
          ) : (
            <InputField
              id="kunjungan"
              label="Tanggal kunjungan"
              type="date"
              required
              min={CATALOG_DATES.first}
              max={CATALOG_DATES.last}
              value={date}
              onChange={(event) => event.target.value && setChosenDay(event.target.value)}
              className="min-h-15"
            />
          )}
          <PeoplePicker
            id="tiket"
            label="Jumlah tiket"
            adults={draft.adults}
            childAges={draft.childAges}
            onChange={(next) => change({ ...draft, ...next })}
          />
        </div>
      }
    >
      <section aria-label="Pilihan wisata">
        <CatalogResults
          loading={results.loading}
          error={results.error}
          onRetry={results.reload}
          isEmpty={results.items.length === 0}
          empty={<p>Tidak ada tempat wisata yang buka di tanggal ini. Coba hari lain.</p>}
        >
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {results.items.map((attraction) => (
              <li key={attraction.id}>
                <AttractionCard
                  attraction={attraction}
                  date={date}
                  chosenDate={picked.get(attraction.id)}
                  clash={visitClash(draft, attraction, date)}
                  disabled={adjusting}
                  onSelect={() => choose(attraction)}
                />
              </li>
            ))}
          </ul>
        </CatalogResults>
      </section>
    </CatalogLayout>
  );
}
