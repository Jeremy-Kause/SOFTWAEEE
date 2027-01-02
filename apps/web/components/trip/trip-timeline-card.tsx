// Urutan pesanan per hari beserta statusnya. Klik satu pesanan untuk melihat tiketnya.
"use client";

import type { Plan, PlanItem } from "@buywaee/contracts";
import { useState } from "react";
import { TicketPassModal } from "@/components/trip/ticket-pass-modal";
import { Badge } from "@/components/ui/badge";
import { formatClock, formatDay, formatTime, formatTimeRange, itemName, itemStatusMeta, itemTypeLabel } from "@/lib/format";
import { isCurrent } from "@/lib/plan-items";

function detail(item: PlanItem): string {
  if (item.type === "TRANSPORT") {
    return `${itemTypeLabel(item)} ${item.fromCity} ke ${item.city}, ${formatTimeRange(item.startAt, item.endAt)}`;
  }
  return item.type === "HOTEL"
    ? `Check-in di ${item.city} mulai ${formatClock(item.startAt)}, sampai ${formatDay(item.endAt)}`
    : `Kunjungan di ${item.city}, sampai ${formatTime(item.endAt)}`;
}

export function TripTimelineCard({ plan }: { plan: Plan }) {
  const [ticket, setTicket] = useState<PlanItem | null>(null);
  const items = plan.items.filter(isCurrent);
  const days = [...new Set(items.map(({ startAt }) => startAt.slice(0, 10)))];

  return (
    <>
      <div className="space-y-9">
        {days.map((day) => (
          <section key={day} aria-label={formatDay(day)}>
            <h2 className="title-md mb-3">{formatDay(day)}</h2>
            <ul>
              {items
                .filter(({ startAt }) => startAt.startsWith(day))
                .map((item) => {
                  const status = itemStatusMeta(item.status);
                  return (
                    <li key={item.id} className="border-t">
                      <button
                        type="button"
                        onClick={() => setTicket(item)}
                        aria-label={`Tiket ${itemName(item)}`}
                        className="grid w-full grid-cols-[3.5rem_minmax(0,1fr)_auto] items-start gap-4 py-4.5 text-left hover:text-primary"
                      >
                        {/* Jam check-in bukan jadwal, jadi tidak sejajar dengan jam berangkat */}
                        <span className="figures font-semibold">
                          {item.type === "HOTEL" ? null : formatClock(item.startAt)}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-lg leading-snug font-semibold">{itemName(item)}</span>
                          <span className="block text-muted-foreground">{detail(item)}</span>
                          {item.statusReason ? <span className="mt-1 block text-warning">{item.statusReason}</span> : null}
                        </span>
                        {plan.status === "DRAFT" ? null : <Badge tone={status.tone}>{status.label}</Badge>}
                      </button>
                    </li>
                  );
                })}
            </ul>
          </section>
        ))}
      </div>
      <TicketPassModal plan={plan} item={ticket} onClose={() => setTicket(null)} />
    </>
  );
}
