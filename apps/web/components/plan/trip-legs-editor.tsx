// Penyusun rute beberapa kota: kota singgah beserta lama menginap dan moda, lalu perjalanan pulang.
"use client";

import type { TripLegInput } from "@buywaee/contracts";
import { CitySelect } from "@/components/search/city-select";
import { Button } from "@/components/ui/button";
import { PlusIcon, TrashIcon } from "@/components/ui/icons";
import { InputField, SelectField } from "@/components/ui/input";
import { travelModeLabel } from "@/lib/format";

const MAX_LEGS = 8;
const MODES = ["PLANE", "TRAIN", "BUS"] as const;
const FALLBACK_CITIES = ["denpasar", "lombok", "yogyakarta", "surabaya", "bandung"] as const;

function pickDifferentCity(...avoid: (string | undefined)[]): string {
  return FALLBACK_CITIES.find((city) => !avoid.includes(city)) ?? "yogyakarta";
}

interface TripLegsEditorProps {
  from: string; // ID kota asal
  legs: TripLegInput[]; // ruas terakhir adalah perjalanan pulang
  onChange: (legs: TripLegInput[]) => void;
}

export function TripLegsEditor({ from, legs, onChange }: TripLegsEditorProps) {
  const update = (index: number, change: Partial<TripLegInput>) =>
    onChange(legs.map((leg, i) => (i === index ? { ...leg, ...change } : leg)));
  const addStop = () => {
    const previous = legs[legs.length - 2]?.to ?? from;
    const returnCity = legs[legs.length - 1].to;
    onChange([...legs.slice(0, -1), { to: pickDifferentCity(previous, returnCity), nights: 2 }, legs[legs.length - 1]]);
  };
  const removeStop = (index: number) => {
    const remaining = legs.filter((_, j) => j !== index);
    const prev = index ? legs[index - 1].to : from;
    const next = remaining[index];
    if (next && next.to === prev) {
      remaining[index] = {
        ...next,
        to: pickDifferentCity(prev, remaining[index + 1]?.to),
        mode: undefined,
      };
    }
    onChange(remaining);
  };

  return (
    <ol className="space-y-2.5">
      {legs.map((leg, i) => {
        const isReturn = i === legs.length - 1;
        const exclude = [i ? legs[i - 1].to : from, ...(legs[i + 1] ? [legs[i + 1].to] : [])];
        return (
          <li key={i} className="surface-inset space-y-2.5 rounded-xl p-3">
            <div className="flex h-5 items-center justify-between">
              <span className="text-[11px] font-semibold text-[var(--earth-bright)]">
                {isReturn ? "Pulang" : `Ruas ${i + 1}`}
              </span>
              {!isReturn && legs.length > 2 ? (
                <button
                  type="button"
                  aria-label={`Hapus ruas ${i + 1}`}
                  onClick={() => removeStop(i)}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[var(--ink-3)] hover:text-[var(--danger-ink)]"
                >
                  <TrashIcon size={13} />
                </button>
              ) : null}
            </div>
            <div className={`grid gap-2.5 ${isReturn ? "grid-cols-2" : "grid-cols-[1fr_72px_1fr]"}`}>
              <CitySelect
                id={`leg-city-${i}`}
                label={isReturn ? "Kembali ke" : "Kota"}
                value={leg.to}
                exclude={exclude}
                onChange={(to) => update(i, { to })}
              />
              {!isReturn ? (
                <InputField
                  id={`leg-nights-${i}`}
                  label="Malam"
                  type="number"
                  min={0}
                  max={14}
                  value={leg.nights}
                  onChange={(event) => update(i, { nights: Math.max(0, Math.min(14, Number(event.target.value) || 0)) })}
                />
              ) : null}
              <SelectField
                id={`leg-mode-${i}`}
                label="Naik"
                value={leg.mode ?? ""}
                onChange={(event) => update(i, { mode: (event.target.value || undefined) as TripLegInput["mode"] })}
              >
                <option value="">Apa saja</option>
                {MODES.map((mode) => (
                  <option key={mode} value={mode}>
                    {travelModeLabel(mode)}
                  </option>
                ))}
              </SelectField>
            </div>
          </li>
        );
      })}
      <li className="flex items-center justify-between gap-3">
        <p className="text-[11px] text-[var(--ink-3)]">Isi 0 malam untuk kota yang hanya dipakai ganti kendaraan.</p>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          className="shrink-0 whitespace-nowrap"
          disabled={legs.length >= MAX_LEGS}
          onClick={addStop}
        >
          <PlusIcon size={13} />
          Tambah Kota
        </Button>
      </li>
    </ol>
  );
}
