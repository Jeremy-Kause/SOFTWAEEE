// Panel keranjang pilihan manual (desktop sticky & dok mengambang mobile) beserta cek kecocokan jadwal.
"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertTriangleIcon, ArrowRightIcon, CheckCircleIcon, LockIcon, TrashIcon } from "@/components/ui/icons";
import { formatRupiah } from "@/lib/format";
import type { SearchBasketEntry } from "@/lib/search-helpers";

interface SearchBasketPanelProps {
  basket: SearchBasketEntry[];
  total: number;
  scheduleIssue: string | null;
  submitting: boolean;
  onRemove: (itemId: string) => void;
  onCheckout: () => void;
}

export function SearchBasketPanel({
  basket,
  total,
  scheduleIssue,
  submitting,
  onRemove,
  onCheckout,
}: SearchBasketPanelProps) {
  return (
    <>
      <div className="lg:sticky lg:top-20 lg:col-span-4">
        <Card highlighted={basket.length > 0} elevated={basket.length === 0} className="space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-semibold text-[var(--ink-1)]">Pilihan Kamu</h2>
            <span className="tabular font-mono text-[11px] text-[var(--ink-3)]">{basket.length} item</span>
          </div>

          {basket.length === 0 ? (
            <p className="surface-inset rounded-xl p-4 text-[12px] text-[var(--ink-3)]">
              Tambahkan transportasi pergi &amp; pulang, hotel, dan tiket wisata dari katalog.
            </p>
          ) : (
            <>
              <div className="surface-inset divide-y divide-[var(--hairline)] rounded-xl">
                {basket.map((entry) => (
                  <div
                    key={entry.preview.id}
                    className="flex items-center justify-between gap-2 px-3 py-2.5 text-[12px]"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        {entry.leg ? (
                          <Badge tone="neutral">{entry.leg === "RETURN" ? "Pulang" : "Pergi"}</Badge>
                        ) : null}
                        <p className="truncate font-medium text-[var(--ink-1)]">{entry.preview.title}</p>
                      </div>
                      <p className="tabular mt-0.5 font-mono text-[11px] text-[var(--earth-bright)]">
                        {formatRupiah(entry.preview.price)}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Hapus ${entry.preview.title}`}
                      onClick={() => onRemove(entry.preview.id)}
                      className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--ink-3)] hover:bg-[var(--crater)] hover:text-[var(--danger-ink)]"
                    >
                      <TrashIcon size={14} />
                    </button>
                  </div>
                ))}
              </div>

              {scheduleIssue ? (
                <div className="flex items-start gap-2 rounded-xl border border-[var(--warn-line)] bg-[var(--warn-wash)] px-3 py-2 text-[11px] text-[var(--warn-ink)]">
                  <AlertTriangleIcon size={14} className="mt-0.5 shrink-0" />
                  <span>{scheduleIssue}</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 rounded-xl border border-[var(--safe-line)] bg-[var(--safe-wash)] px-3 py-2 text-[11px] text-[var(--safe-ink)]">
                  <CheckCircleIcon size={14} className="shrink-0" />
                  <span>Jadwal cocok · Siap lanjut ke PIN</span>
                </div>
              )}
            </>
          )}

          <div className="flex items-baseline justify-between border-t border-[var(--hairline)] pt-3">
            <span className="text-[12px] text-[var(--ink-3)]">Total</span>
            <span className="tabular font-mono text-lg font-bold text-[var(--ink-1)]">{formatRupiah(total)}</span>
          </div>

          <Button
            fullWidth
            size="lg"
            disabled={basket.length === 0 || Boolean(scheduleIssue) || submitting}
            onClick={onCheckout}
          >
            <LockIcon size={15} />
            {submitting ? "Menyimpan Rencana…" : "Lanjut ke PIN"}
            <ArrowRightIcon size={14} />
          </Button>
        </Card>
      </div>

      {basket.length > 0 ? (
        <div className="fixed right-4 bottom-[76px] left-4 z-30 lg:hidden">
          <div className="surface-elevated flex items-center justify-between gap-3 rounded-2xl px-4 py-3 backdrop-blur-md">
            <div className="min-w-0 leading-tight">
              <p className="text-[11px] text-[var(--ink-3)]">{basket.length} item dipilih</p>
              <p className="tabular font-mono text-[15px] font-bold text-[var(--ink-1)]">{formatRupiah(total)}</p>
            </div>
            <Button size="sm" disabled={Boolean(scheduleIssue) || submitting} onClick={onCheckout}>
              <LockIcon size={13} />
              {submitting ? "Menyimpan…" : "Bayar PIN"}
              <ArrowRightIcon size={13} />
            </Button>
          </div>
        </div>
      ) : null}
    </>
  );
}
