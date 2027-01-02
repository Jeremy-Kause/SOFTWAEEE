// Katalog kereta, pesawat, atau bus: pilih jadwal pergi, lalu pulang, lalu lanjut ke hotel.
"use client";

import type { Transport } from "@buywaee/contracts";
import Link from "next/link";
import { useState } from "react";
import { CatalogLayout } from "@/components/search/catalog-layout";
import { NextStepLink } from "@/components/search/next-step-link";
import { SearchBasketPanel } from "@/components/search/search-basket-panel";
import { TransportLegResults } from "@/components/search/transport-leg-results";
import { TransportSearchForm, type StationChoice } from "@/components/search/transport-search-form";
import { Button } from "@/components/ui/button";
import { useTransports } from "@/hooks/use-catalog-search";
import { useTripDraft } from "@/hooks/use-trip-draft";
import { KIND_LABEL, MODE_KIND } from "@/lib/catalog-kinds";
import { travelModeLabel } from "@/lib/format";
import { cityName, modesBetween, reachableFrom, type TravelMode } from "@/lib/stations";
import { findPick, payingPeople } from "@/lib/trip-draft";

const ALL_STATIONS: StationChoice = { from: null, to: null };

const scrollTo = (id: string) =>
  requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }));

export function TransportCatalog({ mode }: { mode: TravelMode }) {
  const { draft, adjusting, changeRoute, pick, unpick } = useTripDraft();
  const [stations, setStations] = useState<StationChoice>(ALL_STATIONS);
  const showAllStations = () => setStations(ALL_STATIONS);
  const { from, to, roundTrip, startDate, endDate } = draft;
  const people = payingPeople(draft);
  const kind = MODE_KIND[mode];
  const isConnected = reachableFrom(mode, from).includes(to);

  const outbound = findPick(draft, "OUTBOUND");
  const inbound = findPick(draft, "RETURN");
  const outboundResults = useTransports(isConnected ? { from, to, date: startDate, people, mode } : null);
  const returnResults = useTransports(isConnected && roundTrip ? { from: to, to: from, date: endDate, people, mode } : null);

  const choose = (leg: "OUTBOUND" | "RETURN") => (item: Transport) => {
    const chosen = { kind: leg, item, people };
    if (findPick(draft, leg)?.item.id === item.id) return unpick(chosen);
    pick(chosen);
    scrollTo(leg === "OUTBOUND" && roundTrip && !inbound ? "pulang-judul" : "langkah-berikutnya");
  };

  return (
    <CatalogLayout
      kind={kind}
      lead={`${KIND_LABEL[kind]} ke`}
      title={cityName(to)}
      form={<TransportSearchForm mode={mode} stations={stations} onStationsChange={setStations} />}
      bar={<SearchBasketPanel kind={kind} />}
    >
      {isConnected ? (
        <>
          <TransportLegResults
            id="pergi-judul"
            mode={mode}
            title="Pergi"
            route={`${cityName(from)} ke ${cityName(to)}`}
            date={startDate}
            results={outboundResults}
            stations={stations}
            onShowAllStations={showAllStations}
            selectedId={outbound?.item.id}
            disabled={adjusting}
            onSelect={choose("OUTBOUND")}
          />
          {roundTrip ? (
            <TransportLegResults
              id="pulang-judul"
              mode={mode}
              title="Pulang"
              route={`${cityName(to)} ke ${cityName(from)}`}
              date={endDate}
              results={returnResults}
              stations={{ from: stations.to, to: stations.from }}
              onShowAllStations={showAllStations}
              selectedId={inbound?.item.id}
              disabled={adjusting}
              onSelect={choose("RETURN")}
            />
          ) : null}
          <div id="langkah-berikutnya" className="scroll-mt-6">
            {outbound && (inbound || !roundTrip) && !findPick(draft, "HOTEL") ? (
              <NextStepLink href="/search/hotels">{`Lanjut pilih hotel di ${cityName(to)}`}</NextStepLink>
            ) : null}
          </div>
        </>
      ) : (
        <section className="space-y-5 rounded-2xl bg-card p-6">
          <h2 className="title-md">
            Belum ada {travelModeLabel(mode).toLowerCase()} langsung dari {cityName(from)} ke {cityName(to)}
          </h2>
          {modesBetween(from, to).length ? (
            <div className="flex flex-wrap gap-2">
              {modesBetween(from, to).map((other) => (
                <Button key={other} asChild>
                  <Link href={`/search/${MODE_KIND[other]}`}>
                    Lihat {travelModeLabel(other).toLowerCase()} ke {cityName(to)}
                  </Link>
                </Button>
              ))}
            </div>
          ) : (
            <p>
              Perjalanan ini perlu singgah di kota lain.{" "}
              <Link href="/plan/new" className="font-semibold text-primary underline underline-offset-4">
                Susun rute beberapa kota dengan Asisten AI
              </Link>
            </p>
          )}
          {reachableFrom(mode, from).length ? (
            <div className="space-y-2">
              <p className="text-muted-foreground">
                {travelModeLabel(mode)} dari {cityName(from)} tersedia ke:
              </p>
              <div className="flex flex-wrap gap-2">
                {reachableFrom(mode, from).map((city) => (
                  <button
                    key={city}
                    type="button"
                    onClick={() => changeRoute(from, city)}
                    className="min-h-11 rounded-lg border px-4 font-medium hover:border-primary hover:text-primary"
                  >
                    {cityName(city)}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      )}
    </CatalogLayout>
  );
}
