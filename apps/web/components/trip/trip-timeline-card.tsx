// Garis waktu pesanan terhubung dengan klik-langsung untuk membuka E-Ticket digital dan QR booking.
"use client";

import type { Plan, PlanItem } from "@buywaee/contracts";
import { useState } from "react";
import { TicketPassModal } from "@/components/trip/ticket-pass-modal";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { BusIcon, HotelIcon, LinkChainIcon, PlaneIcon, TicketIcon, TrainIcon } from "@/components/ui/icons";
import { formatDuration, formatRupiah, formatShortDateTime, itemStatusMeta } from "@/lib/format";

function getCategoryIcon(item: PlanItem) {
  if (item.type === "HOTEL") return HotelIcon;
  if (item.type === "ATTRACTION") return TicketIcon;
  if (/pesawat|air|na\s/i.test(item.title)) return PlaneIcon;
  if (/bus|sinar/i.test(item.title)) return BusIcon;
  return TrainIcon;
}

export function TripTimelineCard({ plan }: { plan: Plan }) {
  const [showArchived, setShowArchived] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<PlanItem | null>(null);

  const activeItems = plan.items.filter((i) => i.status !== "REPLACED" && i.status !== "CANCELED");
  const archivedItems = plan.items.filter((i) => i.status === "REPLACED" || i.status === "CANCELED");

  return (
    <>
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--hairline)] px-5 py-4">
          <h2 className="text-[14px] font-semibold text-[var(--ink-1)]">Urutan Pesanan</h2>
          {archivedItems.length > 0 ? (
            <button
              type="button"
              onClick={() => setShowArchived((v) => !v)}
              className="cursor-pointer text-[12px] font-medium text-[var(--earth-bright)] hover:underline"
            >
              {showArchived ? "Sembunyikan riwayat" : `${archivedItems.length} pesanan lama`}
            </button>
          ) : null}
        </div>

        <div className="p-5">
          <ol className="relative space-y-3 before:absolute before:top-4 before:bottom-4 before:left-[15px] before:w-px before:bg-[var(--hairline-mid)]">
            {activeItems.map((item, idx) => {
              const Icon = getCategoryIcon(item);
              const statusMeta = itemStatusMeta(item.status);
              const hasParent = Boolean(item.dependsOnItemId);

              const surfaceClass =
                item.status === "DISRUPTED"
                  ? "border-[var(--danger-line)] bg-[var(--danger-wash)]"
                  : item.status === "AFFECTED"
                    ? "border-[var(--warn-line)] bg-[var(--warn-wash)]"
                    : "surface-elevated hover:border-[var(--hairline-earth)]";

              return (
                <li key={item.id} className="relative pl-10">
                  <span
                    aria-hidden="true"
                    className={`tabular absolute top-3.5 left-0 flex h-8 w-8 items-center justify-center rounded-full border font-mono text-[11px] font-semibold shadow-[0_2px_6px_rgba(0,0,0,0.5)] ${
                      item.status === "DISRUPTED"
                        ? "border-[var(--danger-line)] bg-[var(--void)] text-[var(--danger-ink)]"
                        : item.status === "AFFECTED"
                          ? "border-[var(--warn-line)] bg-[var(--void)] text-[var(--warn-ink)]"
                          : "border-[var(--hairline-mid)] bg-[var(--void)] text-[var(--ink-2)]"
                    }`}
                  >
                    0{idx + 1}
                  </span>

                  <button
                    type="button"
                    onClick={() => setSelectedTicket(item)}
                    className={`w-full cursor-pointer rounded-xl border p-4 text-left transition-[border-color,transform] duration-150 active:scale-[0.99] ${surfaceClass}`}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="surface-inset mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--earth)]">
                          <Icon size={16} />
                        </span>
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-[13px] font-semibold text-[var(--ink-1)]">{item.title}</h3>
                            <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                          </div>

                          <p className="tabular font-mono text-[11px] text-[var(--ink-2)]">
                            {formatShortDateTime(item.startAt)} → {formatShortDateTime(item.endAt)} ·{" "}
                            {formatDuration(item.startAt, item.endAt)}
                          </p>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--ink-3)]">
                            <span>
                              {item.quantity} {item.type === "HOTEL" ? "kamar" : "orang"}
                            </span>
                            {item.bookingCode ? (
                              <span className="font-mono font-medium text-[var(--earth-bright)]">
                                #{item.bookingCode} · Lihat tiket
                              </span>
                            ) : null}
                            {hasParent ? (
                              <span className="inline-flex items-center gap-1">
                                <LinkChainIcon size={11} className="text-[var(--earth)]" />
                                Mengikuti leg 01
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>

                      <p className="tabular shrink-0 font-mono text-[13px] font-semibold text-[var(--ink-1)] sm:text-right">
                        {formatRupiah(item.price)}
                      </p>
                    </div>

                    {item.statusReason ? (
                      <p className="mt-3 border-t border-dashed border-[var(--hairline-mid)] pt-2.5 text-[12px] text-[var(--ink-2)]">
                        {item.statusReason}
                      </p>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ol>

          {showArchived && archivedItems.length > 0 ? (
            <div className="mt-5 space-y-2 border-t border-[var(--hairline)] pt-4">
              {archivedItems.map((item) => {
                const st = itemStatusMeta(item.status);
                return (
                  <div
                    key={item.id}
                    className="surface-inset flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-[12px] opacity-70"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="truncate text-[var(--ink-2)] line-through">{item.title}</span>
                      <Badge tone={st.tone}>{st.label}</Badge>
                    </div>
                    <span className="tabular shrink-0 font-mono text-[11px] text-[var(--ink-4)] line-through">
                      {formatRupiah(item.price)}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>
      </Card>

      <TicketPassModal plan={plan} item={selectedTicket} onClose={() => setSelectedTicket(null)} />
    </>
  );
}
