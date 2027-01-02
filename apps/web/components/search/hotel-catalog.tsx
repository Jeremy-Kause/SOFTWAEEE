// Katalog hotel: kota, tanggal menginap, dan tamu. Tanggalnya mengikuti transportasi yang sudah dipilih.
"use client";

import type { Room } from "@buywaee/contracts";
import { useState } from "react";
import { CatalogLayout } from "@/components/search/catalog-layout";
import { CatalogResults } from "@/components/search/catalog-results";
import { CitySelect } from "@/components/search/city-select";
import { FilterChips } from "@/components/search/filter-chips";
import { HotelCard } from "@/components/search/hotel-card";
import { NextStepLink } from "@/components/search/next-step-link";
import { PeoplePicker } from "@/components/search/people-picker";
import { SearchBasketPanel } from "@/components/search/search-basket-panel";
import { SortSelect } from "@/components/search/sort-select";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/input";
import { useRooms } from "@/hooks/use-catalog-search";
import { useTripDraft } from "@/hooks/use-trip-draft";
import { defaultOrigin } from "@/lib/catalog-kinds";
import { applyFilters, filterGroups } from "@/lib/filters";
import { groupRooms, HOTEL_FILTERS, sortHotels, type HotelSort } from "@/lib/hotel-groups";
import { addDays } from "@/lib/search-helpers";
import { CATALOG_DATES, cityName } from "@/lib/stations";
import { findPick, moveStart, payingPeople, stayDates } from "@/lib/trip-draft";

const SORTS: Record<HotelSort, string> = { CHEAPEST: "Termurah", RATING: "Nilai tertinggi" };

export function HotelCatalog() {
  const { draft, adjusting, change, changeRoute, pick, unpick } = useTripDraft();
  const [filters, setFilters] = useState<string[]>([]);
  const [sort, setSort] = useState<HotelSort>("CHEAPEST");
  const people = payingPeople(draft);
  const { checkIn, checkOut, nights } = stayDates(draft);
  const results = useRooms(nights > 0 ? { city: draft.to, checkIn, checkOut, people } : null);

  const groups = groupRooms(results.items);
  const shown = sortHotels(applyFilters(HOTEL_FILTERS, groups, filters), sort);
  const selected = findPick(draft, "HOTEL");
  const hasOutbound = Boolean(findPick(draft, "OUTBOUND"));
  const hasReturn = Boolean(findPick(draft, "RETURN"));

  const choose = (room: Room) => {
    const chosen = { kind: "HOTEL" as const, item: room, checkIn, checkOut, people };
    if (selected?.item.roomId === room.roomId) unpick(chosen);
    else pick(chosen);
  };

  return (
    <CatalogLayout
      kind="hotels"
      lead="Hotel di"
      title={cityName(draft.to)}
      bar={<SearchBasketPanel kind="hotels" />}
      form={
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <CitySelect
            id="kota"
            label="Kota"
            value={draft.to}
            onChange={(city) => changeRoute(city === draft.from ? defaultOrigin(city) : draft.from, city)}
          />
          <InputField
            id="check-in"
            label="Check-in"
            type="date"
            required
            min={CATALOG_DATES.first}
            max={addDays(CATALOG_DATES.last, -1)}
            value={checkIn}
            disabled={hasOutbound}
            hint={hasOutbound ? "Mengikuti jadwal tiba" : undefined}
            onChange={(event) => event.target.value && change(moveStart(draft, event.target.value))}
            className="min-h-15"
          />
          <InputField
            id="check-out"
            label={nights > 0 ? `Check-out, ${nights} malam` : "Check-out"}
            type="date"
            required
            min={addDays(checkIn, 1)}
            max={CATALOG_DATES.last}
            value={checkOut}
            disabled={hasReturn}
            hint={hasReturn ? "Mengikuti jadwal pulang" : undefined}
            onChange={(event) => event.target.value && change({ ...draft, endDate: event.target.value })}
            className="min-h-15"
          />
          <PeoplePicker
            id="tamu"
            label="Tamu"
            adults={draft.adults}
            childAges={draft.childAges}
            onChange={(next) => change({ ...draft, ...next })}
          />
        </div>
      }
    >
      {nights > 0 ? (
        <section aria-label="Pilihan hotel" className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 lg:flex-nowrap">
            <FilterChips groups={filterGroups(HOTEL_FILTERS, groups)} selected={filters} onChange={setFilters} />
            {groups.length > 1 ? <SortSelect value={sort} options={SORTS} onChange={setSort} /> : null}
          </div>
          <CatalogResults
            loading={results.loading}
            error={results.error}
            onRetry={results.reload}
            isEmpty={shown.length === 0}
            empty={
              groups.length ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p>Tidak ada hotel yang cocok dengan saringan ini.</p>
                  <Button variant="outline" size="sm" onClick={() => setFilters([])}>
                    Hapus saringan
                  </Button>
                </div>
              ) : (
                <p>Tidak ada kamar yang cukup di tanggal ini. Coba tanggal lain atau kurangi jumlah tamu.</p>
              )
            }
          >
            <ul className="space-y-4">
              {shown.map((group) => (
                <li key={group.hotel} className="space-y-4">
                  <HotelCard
                    group={group}
                    nights={nights}
                    isCheapest={groups.length > 1 && group.hotel === groups[0].hotel}
                    selectedRoomId={selected?.item.roomId}
                    disabled={adjusting}
                    onSelect={choose}
                  />
                  {/* Tepat di bawah pilihannya, supaya terlihat tanpa menggulir ke akhir daftar */}
                  {selected?.item.hotel === group.hotel && !findPick(draft, "ATTRACTION") ? (
                    <NextStepLink href="/search/attractions">{`Lanjut pilih wisata di ${cityName(draft.to)}`}</NextStepLink>
                  ) : null}
                </li>
              ))}
            </ul>
          </CatalogResults>
        </section>
      ) : (
        <p role="alert" className="rounded-2xl bg-card px-6 py-5">
          Anda baru tiba di hari pulang, jadi tidak ada malam untuk menginap. Mundurkan tanggal pulang atau pilih jadwal
          pergi yang lebih awal.
        </p>
      )}
    </CatalogLayout>
  );
}
