// Panel kanan sebelum ada rencana: hanya menampilkan peta interaktif yang bisa diperbesar dalam popup.
"use client";

import { RouteMap } from "@/components/trip/route-map";

interface EmptyPlanPanelProps {
  working: boolean;
  onPickCity: (name: string) => void;
}

export function EmptyPlanPanel({ working, onPickCity }: EmptyPlanPanelProps) {
  return (
    <section aria-label="Peta perjalanan" className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border bg-card">
      <RouteMap cities={[]} onPickCity={onPickCity} className="min-h-80 w-full flex-1" />
      {working ? (
        <p
          role="status"
          className="pointer-events-none absolute bottom-3 left-3 z-10 flex items-center gap-2 rounded-full border bg-card/95 px-3.5 py-1.5 text-sm font-medium shadow-sm backdrop-blur-xs"
        >
          <span aria-hidden="true" className="working-dot size-2.5 rounded-full bg-ring" />
          Sedang menyusun rencana…
        </p>
      ) : null}
    </section>
  );
}
