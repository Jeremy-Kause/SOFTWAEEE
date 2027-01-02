// Susunan rute beberapa kota: kota singgah, lama menginap, dan kendaraannya, lalu perjalanan pulang.
"use client";

import { CitySelect } from "@/components/search/city-select";
import { Button } from "@/components/ui/button";
import { PlusIcon, TrashIcon } from "@/components/ui/icons";
import { SelectField } from "@/components/ui/input";
import { travelModeLabel } from "@/lib/format";
import { cityName } from "@/lib/stations";
import { addStop, legModes, MAX_LEGS, removeStop, updateLeg, type TripForm } from "@/lib/trip-form";

const NIGHTS = Array.from({ length: 15 }, (_, nights) => nights);

export function TripLegsEditor({ form, onChange }: { form: TripForm; onChange: (form: TripForm) => void }) {
  const { from, legs } = form;

  return (
    <div className="space-y-3">
      <ol className="space-y-3">
        {legs.map((leg, index) => {
          const isReturn = index === legs.length - 1;
          const modes = legModes(form, index);
          const start = index ? legs[index - 1].to : from;
          return (
            <li key={index} className="space-y-3 rounded-xl bg-muted p-4">
              <div className="flex min-h-8 items-center justify-between">
                <h3>{isReturn ? "Pulang" : `Kota ${index + 1}`}</h3>
                {!isReturn && legs.length > 2 ? (
                  <button
                    type="button"
                    aria-label={`Hapus ${cityName(leg.to)}`}
                    onClick={() => onChange(removeStop(form, index))}
                    className="-my-2 -mr-2 flex size-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-danger-soft hover:text-destructive"
                  >
                    <TrashIcon size={18} />
                  </button>
                ) : null}
              </div>
              <CitySelect
                id={`ruas-kota-${index}`}
                label={isReturn ? "Kembali ke" : "Ke"}
                value={leg.to}
                exclude={[start, legs[index + 1]?.to]}
                onChange={(to) => onChange(updateLeg(form, index, { to }))}
              />
              <div className="grid grid-cols-2 gap-3">
                <SelectField
                  id={`ruas-moda-${index}`}
                  label="Naik"
                  value={leg.mode ?? ""}
                  onChange={(event) =>
                    onChange(updateLeg(form, index, { mode: modes.find((mode) => mode === event.target.value) }))
                  }
                >
                  <option value="">Yang termurah</option>
                  {modes.map((mode) => (
                    <option key={mode} value={mode}>
                      {travelModeLabel(mode)}
                    </option>
                  ))}
                </SelectField>
                {isReturn ? null : (
                  <SelectField
                    id={`ruas-malam-${index}`}
                    label="Menginap"
                    value={leg.nights}
                    onChange={(event) => onChange(updateLeg(form, index, { nights: Number(event.target.value) }))}
                  >
                    {NIGHTS.map((nights) => (
                      <option key={nights} value={nights}>
                        {nights === 0 ? "Hanya transit" : `${nights} malam`}
                      </option>
                    ))}
                  </SelectField>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <Button variant="outline" size="sm" disabled={legs.length >= MAX_LEGS} onClick={() => onChange(addStop(form))} className="w-full">
        <PlusIcon size={18} />
        Tambah kota
      </Button>
    </div>
  );
}
