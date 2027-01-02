// Satu tiket: jadwal, tempat, penumpang, kode booking, dan kode QR contoh.
"use client";

import type { Plan, PlanItem } from "@buywaee/contracts";
import { cn } from "@/lib/utils";
import {
  dayOffset,
  formatClock,
  formatDay,
  formatTimeRange,
  itemName,
  itemStatusMeta,
  itemTypeLabel,
} from "@/lib/format";

const QR_SIZE = 9;

// Pola tetap untuk kode yang sama, hanya hiasan: tiket simulasi tidak bisa dipindai
function qrCells(seed: string): { x: number; y: number }[] {
  const hash = [...seed].reduce((sum, letter) => Math.imul(sum ^ letter.charCodeAt(0), 16777619), 2166136261);
  const last = QR_SIZE - 1;
  return Array.from({ length: QR_SIZE * QR_SIZE }, (_, i) => ({ x: i % QR_SIZE, y: Math.floor(i / QR_SIZE) })).filter(
    ({ x, y }) => {
      const isCorner = (x < 3 || x > last - 3) && (y < 3 || y > last - 3) && !(x > last - 3 && y > last - 3);
      if (isCorner) return true;
      return (((hash >> ((x * 3 + y * 5) % 28)) ^ (x * 7 + y * 13)) & 1) === 1;
    },
  );
}

function DecorativeQr({ seed }: { seed: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${QR_SIZE} ${QR_SIZE}`}
      shapeRendering="crispEdges"
      className="size-18 shrink-0 rounded-md bg-background p-1.5"
    >
      {qrCells(seed).map(({ x, y }) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" className="fill-foreground" />
      ))}
    </svg>
  );
}

const quantity = ({ type, quantity: count }: PlanItem) =>
  type === "HOTEL" ? `${count} kamar` : type === "ATTRACTION" ? `${count} tiket` : `${count} kursi`;

export function TicketCard({ plan, item }: { plan: Plan; item: PlanItem }) {
  const isSafe = item.status === "ACTIVE";
  const isStay = item.type === "HOTEL";

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-muted">
      <div
        className={cn(
          "flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-6 py-4 text-primary-foreground",
          isSafe ? "bg-primary" : "bg-destructive",
        )}
      >
        <h3 className="text-xl tracking-tight">{itemName(item)}</h3>
        <p>{isSafe ? itemTypeLabel(item) : itemStatusMeta(item.status).label}</p>
      </div>
      <div className="flex flex-1 flex-col justify-between gap-5 p-6">
        <div>
          <p className="figures text-[1.75rem] leading-tight font-semibold">
            {isStay ? `${dayOffset(item.startAt, item.endAt)} malam` : formatTimeRange(item.startAt, item.endAt)}
          </p>
          <p>
            {formatDay(item.startAt)}
            {isStay ? `, check-in ${formatClock(item.startAt)}` : ""}
          </p>
          <p className="text-muted-foreground">
            {item.type === "TRANSPORT" ? `${item.fromCity} ke ${item.city}` : item.city}, {quantity(item)}
          </p>
        </div>
        <div className="flex items-end justify-between gap-4 border-t-2 border-dashed border-input/50 pt-5">
          <div className="min-w-0 space-y-2">
            <div>
              <p className="text-[0.9375rem] text-muted-foreground">Kode booking</p>
              <p className="text-xl font-semibold tracking-widest">{item.bookingCode ?? "Belum dibayar"}</p>
            </div>
            {plan.passengers.length ? (
              <p className="text-[0.9375rem] leading-snug">{plan.passengers.map(({ fullName }) => fullName).join(", ")}</p>
            ) : null}
          </div>
          {item.bookingCode ? <DecorativeQr seed={item.bookingCode} /> : null}
        </div>
      </div>
    </article>
  );
}
