// Formulir penyusun cepat 1 bundle untuk satu atau beberapa kota lewat POST /api/plans/bundle, beserta saran budget.
"use client";

import type { BundleRequest, Plan, TripLegInput } from "@buywaee/contracts";
import { useState } from "react";
import { TripLegsEditor } from "@/components/plan/trip-legs-editor";
import { CitySelect } from "@/components/search/city-select";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SparklesIcon } from "@/components/ui/icons";
import { InputField, SelectField } from "@/components/ui/input";
import { Tabs } from "@/components/ui/tabs";
import { useSession } from "@/hooks/use-session";
import { createBundlePlan, isApiClientError } from "@/lib/api-client";
import { formatRupiah } from "@/lib/format";
import { clampEndDate, parseChildAges } from "@/lib/search-helpers";

interface QuickBundleFormProps {
  initialTo?: string;
  onCreated: (plan: Plan) => void;
  onCancelNew?: () => void;
}

type Mode = "ALL" | "TRAIN" | "BUS" | "PLANE";
type GenerateError = { message: string; cheapestTotal?: number; suggestions?: string[] };

const SAMPLE_LEGS: TripLegInput[] = [
  { to: "surabaya", nights: 0, mode: "PLANE" },
  { to: "malang", nights: 2, mode: "TRAIN" },
  { to: "denpasar", nights: 3, mode: "BUS" },
  { to: "jakarta", nights: 0, mode: "PLANE" },
];

// Budget contoh yang cukup untuk rute bawaan tiap tab
const SAMPLE_BUDGET = { SINGLE: "6000000", MULTI: "12000000" };

function toGenerateError(err: unknown): GenerateError {
  if (!isApiClientError(err)) return { message: "Gagal menyusun bundle perjalanan." };
  const { cheapestTotal, suggestions } = err.details ?? {};
  return {
    message: err.message,
    cheapestTotal: typeof cheapestTotal === "number" ? cheapestTotal : undefined,
    suggestions: Array.isArray(suggestions) ? suggestions.filter((s): s is string => typeof s === "string") : undefined,
  };
}

export function QuickBundleForm({ initialTo = "yogyakarta", onCreated, onCancelNew }: QuickBundleFormProps) {
  const { refreshPlans } = useSession();
  const [tripType, setTripType] = useState<"SINGLE" | "MULTI">("SINGLE");
  const [fromCity, setFromCity] = useState(initialTo === "jakarta" ? "yogyakarta" : "jakarta");
  const [toCity, setToCity] = useState(initialTo);
  const [legs, setLegs] = useState(SAMPLE_LEGS);
  const [startDate, setStartDate] = useState("2027-02-05");
  const [endDate, setEndDate] = useState("2027-02-07");
  const [adults, setAdults] = useState("2");
  const [childAgesText, setChildAgesText] = useState("8, 5");
  const [typedBudget, setTypedBudget] = useState<string | null>(null);
  const budget = typedBudget ?? SAMPLE_BUDGET[tripType];
  const [mode, setMode] = useState<Mode>(initialTo === "yogyakarta" ? "TRAIN" : "ALL");
  const [hotelArea, setHotelArea] = useState("");
  const [withAttraction, setWithAttraction] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<GenerateError | null>(null);

  // Moda yang dipilih untuk rute lama belum tentu ada di rute baru
  const changeRoute = (apply: () => void) => {
    apply();
    setMode("ALL");
  };

  const handleTripTypeChange = (nextType: "SINGLE" | "MULTI") => {
    if (nextType === "MULTI" && legs[0]?.to === fromCity) {
      const replacement =
        ["yogyakarta", "surabaya", "denpasar", "bandung", "lombok"].find(
          (city) => city !== fromCity && city !== legs[1]?.to,
        ) ?? "yogyakarta";
      setLegs([{ ...legs[0], to: replacement, mode: undefined }, ...legs.slice(1)]);
    } else if (nextType === "SINGLE" && toCity === fromCity) {
      setToCity(fromCity === "yogyakarta" ? "jakarta" : "yogyakarta");
      setMode("ALL");
    }
    setTripType(nextType);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (generating) return;
    setGenerateError(null);

    const adultsCount = Math.max(1, Math.min(6, Number(adults) || 2));
    const childAges = parseChildAges(childAgesText);
    if (adultsCount + childAges.length > 6) {
      setGenerateError({ message: "Jumlah seluruh penumpang maksimal 6 orang (dewasa + anak)." });
      return;
    }
    if (tripType === "MULTI" && !legs.some((leg) => leg.nights > 0)) {
      setGenerateError({ message: "Minimal satu kota tujuan harus menginap (minimal 1 malam)." });
      return;
    }

    setGenerating(true);

    const shared = {
      from: fromCity,
      startDate,
      adults: adultsCount,
      childAges,
      budget: Math.max(100_000, Number(budget) || 6_000_000),
      ...(withAttraction ? {} : { includeAttraction: false }),
    };
    const request: BundleRequest =
      tripType === "MULTI"
        ? { ...shared, legs }
        : {
            ...shared,
            to: toCity,
            endDate,
            ...(mode !== "ALL" ? { modes: [mode] } : {}),
            ...(hotelArea.trim() ? { hotelArea: hotelArea.trim() } : {}),
          };

    try {
      const created = await createBundlePlan(request);
      await refreshPlans();
      onCreated(created);
    } catch (err: unknown) {
      setGenerateError(toGenerateError(err));
    } finally {
      setGenerating(false);
    }
  };

  return (
    <Card elevated className="p-5">
      <div className="mb-4 flex items-start justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-semibold text-[var(--ink-1)]">Atur Kebutuhan Cepat</h2>
          <p className="mt-0.5 text-[12px] text-[var(--ink-3)]">Isi rutenya di sini, atau tulis di percakapan agen.</p>
        </div>
        {onCancelNew ? (
          <button
            type="button"
            onClick={onCancelNew}
            className="shrink-0 cursor-pointer text-[12px] font-medium text-[var(--earth-bright)] hover:underline"
          >
            Lihat draf
          </button>
        ) : null}
      </div>

      {generateError ? (
        <div className="mb-4">
          <Alert tone="warn" title="Bundle Belum Dapat Disusun">
            <p>{generateError.message}</p>
            {generateError.cheapestTotal !== undefined ? (
              <p className="tabular mt-1 font-mono text-[12px] font-semibold text-[var(--warn-ink)]">
                Termurah: {formatRupiah(generateError.cheapestTotal)}
              </p>
            ) : null}
            {generateError.suggestions?.length ? (
              <ul className="mt-1.5 space-y-0.5 text-[12px]">
                {generateError.suggestions.map((s) => (
                  <li key={s}>• {s}</li>
                ))}
              </ul>
            ) : null}
          </Alert>
        </div>
      ) : null}

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
        <Tabs
          ariaLabel="Jenis perjalanan"
          value={tripType}
          onChange={handleTripTypeChange}
          options={[
            { value: "SINGLE", label: "Satu Kota" },
            { value: "MULTI", label: "Beberapa Kota" },
          ]}
        />

        <div className="grid grid-cols-2 gap-2.5">
          <CitySelect
            id="q-from"
            label="Asal"
            value={fromCity}
            exclude={tripType === "MULTI" ? legs[0].to : toCity}
            onChange={(id) => changeRoute(() => setFromCity(id))}
          />
          {tripType === "SINGLE" ? (
            <CitySelect
              id="q-to"
              label="Tujuan"
              value={toCity}
              exclude={fromCity}
              onChange={(id) => changeRoute(() => setToCity(id))}
            />
          ) : null}
          <InputField
            id="q-start"
            label="Pergi"
            type="date"
            min="2027-01-01"
            max="2027-03-31"
            value={startDate}
            onChange={(e) => {
              const next = e.target.value;
              setStartDate(next);
              setEndDate(clampEndDate(next, endDate));
            }}
          />
          {tripType === "SINGLE" ? (
            <InputField
              id="q-end"
              label="Pulang"
              type="date"
              min={startDate}
              max="2027-03-31"
              value={endDate}
              onChange={(e) => setEndDate(clampEndDate(startDate, e.target.value))}
            />
          ) : null}
        </div>

        {tripType === "MULTI" ? <TripLegsEditor from={fromCity} legs={legs} onChange={setLegs} /> : null}

        <div className="grid grid-cols-2 gap-2.5">
          <InputField
            id="q-adults"
            label="Dewasa"
            type="number"
            min={1}
            max={6}
            value={adults}
            onChange={(e) => setAdults(e.target.value)}
          />
          <InputField
            id="q-kids"
            label="Usia Anak"
            value={childAgesText}
            onChange={(e) => setChildAgesText(e.target.value)}
            placeholder="8, 5"
          />
          {tripType === "SINGLE" ? (
            <SelectField id="q-mode" label="Moda" value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
              <option value="ALL">Semua Moda</option>
              <option value="TRAIN">Kereta</option>
              <option value="BUS">Bus</option>
              <option value="PLANE">Pesawat</option>
            </SelectField>
          ) : null}
          <InputField
            id="q-budget"
            label="Budget (Rp)"
            type="number"
            step={100000}
            min={500000}
            value={budget}
            onChange={(e) => setTypedBudget(e.target.value)}
          />
        </div>

        {tripType === "SINGLE" ? (
          <InputField
            id="q-area"
            label="Area Hotel (opsional)"
            value={hotelArea}
            onChange={(e) => setHotelArea(e.target.value)}
            placeholder="Mis. Malioboro"
          />
        ) : null}

        <label className="flex cursor-pointer items-center gap-2 text-[12px] text-[var(--ink-2)]">
          <input
            type="checkbox"
            checked={withAttraction}
            onChange={(e) => setWithAttraction(e.target.checked)}
            className="h-4 w-4 accent-[var(--earth)]"
          />
          Sertakan tiket wisata di tiap kota
        </label>

        <Button type="submit" fullWidth size="lg" disabled={generating}>
          <SparklesIcon size={15} />
          {generating ? "Menyusun Bundle…" : "Susun 1 Bundle"}
        </Button>
      </form>
    </Card>
  );
}
