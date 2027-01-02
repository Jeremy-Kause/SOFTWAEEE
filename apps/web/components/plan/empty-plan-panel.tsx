// Panel hasil sebelum ada rencana: peta Indonesia, kota yang bisa dipilih, dan draf yang belum dibayar.
"use client";

import { useState } from "react";
import { RouteMap } from "@/components/trip/route-map";
import { useSession } from "@/hooks/use-session";
import type { PlanSummary } from "@/lib/api-client";
import { formatRupiah } from "@/lib/format";
import { groupByIsland } from "@/lib/plan-route";

interface EmptyPlanPanelProps {
  route: string[]; // nama kota dari formulir; kosong berarti tampilkan seluruh Indonesia
  working: boolean;
  drafts: PlanSummary[];
  onPickCity: (name: string) => void;
  onOpenDraft: (planId: string) => void;
}

export function EmptyPlanPanel({ route, working, drafts, onPickCity, onOpenDraft }: EmptyPlanPanelProps) {
  const { cities } = useSession();
  const [highlight, setHighlight] = useState<string>();
  const hasRoute = route.length > 0;

  return (
    <section aria-label="Hasil rencana" className="flex min-h-0 flex-1 flex-col panel-scroll rounded-3xl bg-sea">
      <div className="px-6 pt-5 pb-1 sm:px-7">
        <h2 className="title-lg">{working ? "Sedang disusun" : hasRoute ? "Rute Anda" : "Mau ke mana?"}</h2>
        <p role="status" className="mt-1 text-[1.0625rem]">
          {working
            ? "Rencananya muncul di sini setelah asisten selesai."
            : hasRoute
              ? "Isi formulirnya, lalu rencananya muncul di sini."
              : "Pilih kota, atau tulis di percakapan."}
        </p>
      </div>

      <RouteMap
        cities={route}
        legs={route.slice(1).map((to, i) => ({
          from: route[i],
          to,
          mode: "TRAIN",
          tone: i > 0 && i === route.length - 2 && to === route[0] ? "soft" : "primary",
          label: "",
        }))}
        highlight={highlight}
        className="min-h-64 flex-[1_1_16rem]"
      />

      {hasRoute || working ? null : (
        <div className="grid gap-x-6 gap-y-3 px-5 pb-5 sm:px-7 xl:grid-cols-2">
          {groupByIsland(cities).map(([island, members]) => (
            <div key={island} role="group" aria-label={island} className="flex flex-wrap items-center gap-1.5">
              <span className="w-full text-sm text-muted-foreground">{island}</span>
              {members.map(({ id, name }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onPickCity(name)}
                  onMouseEnter={() => setHighlight(name)}
                  onFocus={() => setHighlight(name)}
                  className="min-h-11 rounded-lg bg-background px-4 font-medium hover:text-primary hover:ring-2 hover:ring-primary"
                >
                  {name}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}

      {drafts.length && !working ? (
        <div className="space-y-2 rounded-b-3xl border border-sea bg-card px-5 py-4 sm:px-7">
          <h3>Lanjutkan draf</h3>
          <ul className="flex flex-wrap gap-2">
            {drafts.slice(0, 3).map(({ id, title, total }) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => onOpenDraft(id)}
                  className="min-h-11 rounded-lg border px-4 py-1.5 text-left leading-snug hover:border-primary hover:text-primary"
                >
                  <span className="block font-semibold">{title}</span>
                  <span className="figures block text-[0.9375rem] text-muted-foreground">{formatRupiah(total)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
