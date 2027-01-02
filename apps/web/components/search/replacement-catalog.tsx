// Cari sendiri pengganti transportasi yang terganggu. Rute dan jumlah orangnya tetap; moda dan tanggalnya bebas.
"use client";

import type { Transport } from "@buywaee/contracts";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CatalogLayout } from "@/components/search/catalog-layout";
import { CatalogTabs } from "@/components/search/catalog-tabs";
import { TransportLegResults } from "@/components/search/transport-leg-results";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useTransports } from "@/hooks/use-catalog-search";
import { usePlan } from "@/hooks/use-plan";
import { useSession } from "@/hooks/use-session";
import { createPlanRepairs, isApiClientError } from "@/lib/api-client";
import { MODE_KIND } from "@/lib/catalog-kinds";
import { countBillablePeople, travelModeLabel } from "@/lib/format";
import { cityId } from "@/lib/plan-route";
import { CATALOG_DATES, modesBetween, type TravelMode } from "@/lib/stations";

export function ReplacementCatalog({ mode, planId }: { mode: TravelMode; planId: string }) {
  const router = useRouter();
  const { cities } = useSession();
  const { plan, error: planError } = usePlan(planId);
  const [chosenDate, setChosenDate] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const disrupted = plan?.items.find(({ id }) => id === plan.disruption?.itemId);
  const fromCity = disrupted?.fromCity ?? "";
  const toCity = disrupted?.city ?? "";
  const route = { from: cityId(cities, fromCity), to: cityId(cities, toCity) };
  const date = chosenDate ?? disrupted?.startAt.slice(0, 10) ?? "";
  const results = useTransports(
    plan && disrupted ? { ...route, date, people: countBillablePeople(plan.adults, plan.childAges), mode } : null,
  );

  const choose = async (transport: Transport) => {
    setError(null);
    setSaving(true);
    try {
      await createPlanRepairs(planId, { transportId: transport.id });
      router.push(`/trips/${planId}/repair`);
    } catch (err: unknown) {
      setError(isApiClientError(err) ? err.message : "Pengganti itu belum bisa dipakai. Coba lagi.");
      setSaving(false);
    }
  };

  if (planError || (plan && !disrupted)) {
    return (
      <main className="mx-auto w-full max-w-312 space-y-5 px-6 py-14">
        <h1 className="title-lg">Tidak ada yang perlu diganti</h1>
        <p className="text-lg">{planError ?? "Perjalanan ini tidak sedang terganggu."}</p>
        <Button asChild>
          <Link href="/trips">Perjalanan saya</Link>
        </Button>
      </main>
    );
  }
  if (!plan || !disrupted) return <Skeleton className="m-6 h-96" />;

  const modes = modesBetween(route.from, route.to);
  return (
    <CatalogLayout
      kind={MODE_KIND[mode]}
      lead={`Pengganti ${disrupted.title.replace(` ${fromCity}–${toCity}`, "")}`}
      title={`${fromCity} ke ${toCity}`}
      back={{ href: `/trips/${planId}/repair`, label: "Pilihan pengganti" }}
      tabs={
        <CatalogTabs active={MODE_KIND[mode]} kinds={modes.map((other) => MODE_KIND[other])} query={`?replaceFor=${planId}`} />
      }
      form={
        <div className="max-w-xs">
          <InputField
            id="berangkat"
            label="Tanggal berangkat"
            type="date"
            required
            min={disrupted.startAt.slice(0, 10)}
            max={CATALOG_DATES.last}
            value={date}
            onChange={(event) => event.target.value && setChosenDate(event.target.value)}
          />
        </div>
      }
    >
      {error ? (
        <Alert tone="danger" title="Jadwal itu tidak bisa dipakai">
          <p>{error}</p>
        </Alert>
      ) : null}
      <TransportLegResults
        id="pengganti-judul"
        mode={mode}
        title={`Pilih ${travelModeLabel(mode).toLowerCase()} pengganti`}
        route={`${fromCity} ke ${toCity}`}
        date={date}
        results={{ ...results, items: results.items.filter(({ id }) => id !== disrupted.refId) }}
        disabled={saving}
        onSelect={(transport) => void choose(transport)}
      />
    </CatalogLayout>
  );
}
