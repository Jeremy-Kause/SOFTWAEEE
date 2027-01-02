// Bilah rencana di bawah layar katalog: yang sudah dan belum dipilih, masalah jadwal, total, dan tombol lanjut.
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronDownIcon, TrashIcon } from "@/components/ui/icons";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useSession } from "@/hooks/use-session";
import { useTripDraft } from "@/hooks/use-trip-draft";
import { createManualPlan, isApiClientError } from "@/lib/api-client";
import { KIND_MODE, MODE_KIND, type CatalogKind } from "@/lib/catalog-kinds";
import { formatRupiah } from "@/lib/format";
import { pickName } from "@/lib/refit-draft";
import { draftIssues, draftTotal, findPick, toPlanRequest } from "@/lib/trip-draft";
import { cn } from "@/lib/utils";

export function SearchBasketPanel({ kind }: { kind: CatalogKind }) {
  const router = useRouter();
  const { cities, refreshPlans } = useSession();
  const { draft, adjusting, notice, change, unpick, reset } = useTripDraft();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const utcOffset = cities.find(({ id }) => id === draft.to)?.utcOffset;
  const issues = adjusting ? [] : draftIssues(draft, utcOffset);
  const messages = saveError ? [...issues, saveError] : issues;

  const outbound = findPick(draft, "OUTBOUND");
  const inbound = findPick(draft, "RETURN");
  const hotel = findPick(draft, "HOTEL");
  const visits = draft.picks.filter((pick) => pick.kind === "ATTRACTION");
  const transportKind = KIND_MODE[kind] ? kind : "trains";
  const slots = [
    { label: "Pergi", href: outbound ? MODE_KIND[outbound.item.mode] : transportKind, name: outbound?.item.code },
    ...(draft.roundTrip
      ? [{ label: "Pulang", href: inbound ? MODE_KIND[inbound.item.mode] : transportKind, name: inbound?.item.code }]
      : []),
    { label: "Hotel", href: "hotels", name: hotel?.item.hotel },
    {
      label: "Wisata",
      href: "attractions",
      name: visits.length > 1 ? `${visits.length} tempat` : visits[0] && pickName(visits[0]),
    },
  ];

  const save = async () => {
    setSaveError(null);
    setSaving(true);
    try {
      const plan = await createManualPlan(toPlanRequest(draft));
      await refreshPlans();
      router.push(`/trips/${plan.id}/confirm`);
      reset();
    } catch (error: unknown) {
      setSaveError(isApiClientError(error) ? error.message : "Rencana belum bisa disimpan. Coba lagi.");
      setSaving(false);
    }
  };

  return (
    <aside
      aria-label="Rencana Anda"
      className="sticky bottom-0 z-30 bg-card shadow-[0_-10px_28px_-16px_rgba(28,43,51,0.35)]"
    >
      <div className="mx-auto flex max-w-312 flex-wrap items-center gap-x-8 gap-y-2.5 px-4 py-3 sm:px-6">
        {notice ? (
          <p role="status" className="flex basis-full flex-wrap items-center gap-x-3 text-[0.9375rem]">
            {notice.text}
            {notice.undo ? (
              <button
                type="button"
                onClick={() => notice.undo && change(notice.undo)}
                className="min-h-11 font-semibold text-primary underline underline-offset-4"
              >
                Kembalikan
              </button>
            ) : null}
          </p>
        ) : null}
        {messages.map((message) => (
          <p key={message} role="alert" className="basis-full text-[0.9375rem] text-destructive">
            {message}
          </p>
        ))}

        <ul
          className="hidden min-w-0 flex-1 gap-5 md:grid"
          style={{ gridTemplateColumns: `repeat(${slots.length}, minmax(0, 1fr))` }}
        >
          {slots.map(({ label, href, name }) => (
            <li key={label} className="min-w-0">
              <Link href={`/search/${href}`} className="block min-h-11 leading-snug hover:text-primary">
                <span className="block text-sm text-muted-foreground">{label}</span>
                <span className={cn("block truncate", name ? "font-semibold" : "text-muted-foreground")}>
                  {name ?? "Belum dipilih"}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-between gap-4 max-md:w-full">
          <Popover>
            <PopoverTrigger
              disabled={draft.picks.length === 0}
              className="group flex min-h-11 items-center gap-1.5 rounded-lg disabled:cursor-default"
            >
              <span className="sr-only">Rincian rencana, total</span>
              <span
                aria-live="polite"
                className={cn("figures text-[1.625rem] font-semibold whitespace-nowrap", adjusting && "text-muted-foreground")}
              >
                {adjusting ? "Menghitung…" : formatRupiah(draftTotal(draft))}
              </span>
              {draft.picks.length ? <ChevronDownIcon size={20} className="rotate-180 text-muted-foreground" /> : null}
            </PopoverTrigger>
            <PopoverContent side="top" className="p-3">
              <ul className="divide-y">
                {draft.picks.map((pick) => (
                  <li key={`${pick.kind}-${pickName(pick)}`} className="flex items-center gap-2 py-1.5 pl-2">
                    <span className="min-w-0 flex-1 leading-snug">
                      <span className="block truncate font-semibold">{pickName(pick)}</span>
                      <span className="figures block text-[0.9375rem] text-muted-foreground">
                        {formatRupiah(pick.item.totalPrice)}
                      </span>
                    </span>
                    <button
                      type="button"
                      aria-label={`Hapus ${pickName(pick)}`}
                      onClick={() => unpick(pick)}
                      className="flex size-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-danger-soft hover:text-destructive"
                    >
                      <TrashIcon size={18} />
                    </button>
                  </li>
                ))}
              </ul>
            </PopoverContent>
          </Popover>
          <Button
            disabled={draft.picks.length === 0 || issues.length > 0 || adjusting || saving}
            onClick={() => void save()}
          >
            {saving ? "Menyimpan…" : "Lanjut"}
          </Button>
        </div>
      </div>
    </aside>
  );
}
