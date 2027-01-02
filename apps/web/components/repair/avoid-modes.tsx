// Tombol "Jangan naik": menyusun ulang pilihan pengganti tanpa kendaraan yang dihindari.
"use client";

import { travelModeLabel } from "@/lib/format";
import type { TravelMode } from "@/lib/stations";
import { cn } from "@/lib/utils";

interface AvoidModesProps {
  modes: TravelMode[];
  avoided: TravelMode[];
  busy: boolean;
  onChange: (avoided: TravelMode[]) => void;
}

export function AvoidModes({ modes, avoided, busy, onChange }: AvoidModesProps) {
  return (
    <div role="group" aria-label="Kendaraan yang dihindari" className="flex flex-wrap items-center gap-2">
      <span className="text-[0.9375rem]">Jangan naik</span>
      {modes.map((mode) => {
        const isAvoided = avoided.includes(mode);
        return (
          <button
            key={mode}
            type="button"
            aria-pressed={isAvoided}
            disabled={busy}
            onClick={() => onChange(isAvoided ? avoided.filter((other) => other !== mode) : [...avoided, mode])}
            className={cn(
              "min-h-11 rounded-lg px-4 text-[0.9375rem] font-medium disabled:text-muted-foreground",
              isAvoided ? "bg-foreground text-background" : "bg-card hover:text-primary hover:ring-2 hover:ring-primary",
            )}
          >
            {travelModeLabel(mode).toLowerCase()}
          </button>
        );
      })}
      {busy ? (
        <span role="status" className="text-[0.9375rem]">
          Menyusun ulang pilihan…
        </span>
      ) : null}
    </div>
  );
}
