// Jadwal untuk satu arah perjalanan beserta saringan dan urutannya. Setelah dipilih, daftarnya terlipat.
"use client";

import type { Transport } from "@buywaee/contracts";
import { useState } from "react";
import { CatalogResults } from "@/components/search/catalog-results";
import { FilterChips } from "@/components/search/filter-chips";
import { ANY_STATION } from "@/components/search/place-select";
import { SortSelect } from "@/components/search/sort-select";
import { TransportCard } from "@/components/search/transport-card";
import { Button } from "@/components/ui/button";
import type { CatalogState } from "@/hooks/use-catalog-search";
import { applyFilters, filterGroups } from "@/lib/filters";
import { formatDay } from "@/lib/format";
import type { TravelMode } from "@/lib/stations";
import { sortTransports, TRANSPORT_FILTERS, type TransportSort } from "@/lib/transport-details";

const SORTS: Record<TransportSort, string> = {
  CHEAPEST: "Termurah",
  EARLIEST: "Berangkat paling awal",
  FASTEST: "Paling cepat",
};

interface TransportLegResultsProps {
  id: string;
  mode: TravelMode;
  title: string;
  route: string;
  date: string;
  results: CatalogState<Transport>;
  stations?: { from: string | null; to: string | null }; // null berarti semua stasiun di kota itu
  onShowAllStations?: () => void;
  selectedId?: string;
  disabled?: boolean;
  onSelect: (transport: Transport) => void;
}

export function TransportLegResults({
  id,
  mode,
  title,
  route,
  date,
  results,
  stations,
  onShowAllStations,
  selectedId,
  disabled,
  onSelect,
}: TransportLegResultsProps) {
  const [filters, setFilters] = useState<string[]>([]);
  const [sort, setSort] = useState<TransportSort>("CHEAPEST");
  const [showAll, setShowAll] = useState(false);

  const atStations = results.items.filter(
    ({ from, to }) => (!stations?.from || stations.from === from) && (!stations?.to || stations.to === to),
  );
  const shown = sortTransports(applyFilters(TRANSPORT_FILTERS[mode], atStations, filters), sort);
  const prices = atStations.map(({ price }) => price);
  const [cheapest, highest] = [Math.min(...prices), Math.max(...prices)];
  const selected = atStations.find((transport) => transport.id === selectedId);
  const isFolded = Boolean(selected) && !showAll;

  return (
    <section aria-labelledby={id} className="scroll-mt-6 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div>
          <h2 id={id} className="text-[1.75rem] leading-tight tracking-[-0.03em]">
            {title}
          </h2>
          <p className="text-lg text-muted-foreground">
            {route}, {formatDay(date)}
          </p>
        </div>
        {isFolded ? (
          <Button variant="outline" size="sm" onClick={() => setShowAll(true)}>
            Ganti jadwal
          </Button>
        ) : atStations.length > 1 ? (
          <SortSelect value={sort} options={SORTS} onChange={setSort} />
        ) : null}
      </div>

      {isFolded ? null : (
        <FilterChips groups={filterGroups(TRANSPORT_FILTERS[mode], atStations)} selected={filters} onChange={setFilters} />
      )}

      <CatalogResults
        loading={results.loading}
        error={results.error}
        onRetry={results.reload}
        isEmpty={shown.length === 0}
        empty={
          atStations.length ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p>Tidak ada jadwal yang cocok dengan saringan ini.</p>
              <Button variant="outline" size="sm" onClick={() => setFilters([])}>
                Hapus saringan
              </Button>
            </div>
          ) : results.items.length ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p>Tidak ada jadwal yang memakai {[stations?.from, stations?.to].filter(Boolean).join(" dan ")}.</p>
              <Button variant="outline" size="sm" onClick={onShowAllStations}>
                {ANY_STATION[mode]}
              </Button>
            </div>
          ) : (
            <p>Tidak ada kursi yang cukup di tanggal ini. Coba tanggal lain atau kurangi jumlah penumpang.</p>
          )
        }
      >
        <ul className="space-y-3">
          {(isFolded && selected ? [selected] : shown).map((transport) => (
            <li key={transport.id}>
              <TransportCard
                transport={transport}
                isCheapest={cheapest < highest && transport.price === cheapest}
                selected={transport.id === selectedId}
                disabled={disabled}
                onSelect={() => {
                  setShowAll(false);
                  onSelect(transport);
                }}
              />
            </li>
          ))}
        </ul>
      </CatalogResults>
    </section>
  );
}
