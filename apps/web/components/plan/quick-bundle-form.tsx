// Formulir penyusun cepat 1 bundle yang langsung memanggil POST /api/plans/bundle beserta saran saat budget kurang.
"use client";

import type { Plan } from "@buywaee/contracts";
import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SparklesIcon } from "@/components/ui/icons";
import { InputField, SelectField } from "@/components/ui/input";
import { useSession } from "@/hooks/use-session";
import { createBundlePlan, isApiClientError } from "@/lib/api-client";
import { formatRupiah } from "@/lib/format";
import { clampEndDate, parseChildAges } from "@/lib/search-helpers";

interface QuickBundleFormProps {
  initialTo?: string;
  onCreated: (plan: Plan) => void;
  onCancelNew?: () => void;
}

export function QuickBundleForm({ initialTo = "yogyakarta", onCreated, onCancelNew }: QuickBundleFormProps) {
  const { cities, refreshPlans } = useSession();
  const [toCity, setToCity] = useState(initialTo);
  const [startDate, setStartDate] = useState("2027-02-05");
  const [endDate, setEndDate] = useState("2027-02-07");
  const [adults, setAdults] = useState("2");
  const [childAgesText, setChildAgesText] = useState("8, 5");
  const [budget, setBudget] = useState("6000000");
  const [mode, setMode] = useState<"ALL" | "TRAIN" | "BUS" | "PLANE">("TRAIN");
  const [hotelArea, setHotelArea] = useState("");
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<{
    message: string;
    cheapestTotal?: number;
    suggestions?: string[];
  } | null>(null);

  const destinationCities = cities.filter((c) => c.id !== "jakarta");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (generating) return;
    setGenerateError(null);
    setGenerating(true);

    try {
      const created = await createBundlePlan({
        from: "jakarta",
        to: toCity,
        startDate,
        endDate,
        adults: Math.max(1, Math.min(6, Number(adults) || 2)),
        childAges: parseChildAges(childAgesText),
        budget: Math.max(100_000, Number(budget) || 6_000_000),
        ...(mode !== "ALL" ? { modes: [mode] } : {}),
        ...(hotelArea.trim() ? { hotelArea: hotelArea.trim() } : {}),
      });
      await refreshPlans();
      onCreated(created);
    } catch (err: unknown) {
      if (isApiClientError(err) && err.code === "BUDGET_NOT_MET") {
        const cheapestTotal = typeof err.details?.cheapestTotal === "number" ? err.details.cheapestTotal : undefined;
        const suggestions = Array.isArray(err.details?.suggestions)
          ? err.details.suggestions.filter((s): s is string => typeof s === "string")
          : undefined;
        setGenerateError({ message: err.message, cheapestTotal, suggestions });
      } else {
        setGenerateError({
          message: isApiClientError(err) ? err.message : "Gagal menyusun bundle perjalanan.",
        });
      }
    } finally {
      setGenerating(false);
    }
  };

  return (
    <Card elevated className="p-5">
      <div className="mb-4 flex items-start justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-semibold text-[var(--ink-1)]">Atur Kebutuhan Cepat</h2>
          <p className="mt-0.5 text-[12px] text-[var(--ink-3)]">
            Langsung panggil penyusun 1 bundle backend atau tulis di percakapan agen.
          </p>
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
            {generateError.suggestions && generateError.suggestions.length > 0 ? (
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
        <div className="space-y-1.5">
          <span className="block text-[12px] font-medium text-[var(--ink-2)]">Tujuan dari Jakarta</span>
          {destinationCities.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {destinationCities.map((c) => {
                const active = toCity === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setToCity(c.id)}
                    className={`h-8 cursor-pointer rounded-lg border px-2.5 text-[12px] font-medium transition-colors ${
                      active
                        ? "border-[var(--hairline-earth)] bg-[var(--earth-wash)] text-[var(--earth-bright)]"
                        : "border-[var(--hairline)] bg-[var(--inset)] text-[var(--ink-2)] hover:text-[var(--ink-1)]"
                    }`}
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-[12px] text-[var(--ink-3)]">Memuat daftar kota dari server…</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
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
          <InputField
            id="q-end"
            label="Pulang"
            type="date"
            min={startDate}
            max="2027-03-31"
            value={endDate}
            onChange={(e) => setEndDate(clampEndDate(startDate, e.target.value))}
          />
        </div>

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
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <SelectField
            id="q-mode"
            label="Moda"
            value={mode}
            onChange={(e) => setMode(e.target.value as "ALL" | "TRAIN" | "BUS" | "PLANE")}
          >
            <option value="TRAIN">Kereta</option>
            <option value="BUS">Bus</option>
            <option value="PLANE">Pesawat</option>
            <option value="ALL">Semua Moda</option>
          </SelectField>
          <InputField
            id="q-budget"
            label="Budget (Rp)"
            type="number"
            step={100000}
            min={500000}
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
          />
        </div>

        <InputField
          id="q-area"
          label="Area Hotel (opsional)"
          value={hotelArea}
          onChange={(e) => setHotelArea(e.target.value)}
          placeholder="Mis. Malioboro"
        />

        <Button type="submit" fullWidth size="lg" disabled={generating}>
          <SparklesIcon size={15} />
          {generating ? "Menyusun Bundle…" : "Susun 1 Bundle"}
        </Button>
      </form>
    </Card>
  );
}
