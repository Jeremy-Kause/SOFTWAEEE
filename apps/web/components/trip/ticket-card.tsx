// Satu lembar tiket: jadwal, pemilik, dan sobekan berisi kode booking dan kode QR contoh.
import type { Plan, PlanItem } from "@buywaee/contracts";
import { KindIcon } from "@/components/search/kind-icon";
import { MODE_KIND } from "@/lib/catalog-kinds";
import { cn } from "@/lib/utils";
import {
  dayOffset,
  formatClock,
  formatDay,
  formatDuration,
  formatTime,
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
      className="size-20 shrink-0 rounded-md bg-background p-1.5"
    >
      {qrCells(seed).map(({ x, y }) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" className="fill-foreground" />
      ))}
    </svg>
  );
}

interface Leg {
  from: [main: string, note: string];
  middle: string;
  to: [main: string, note: string];
}

function legOf({ type, startAt, endAt, fromCity, city }: PlanItem): Leg {
  if (type === "HOTEL") {
    return {
      from: [formatDay(startAt, true), `Check-in ${formatClock(startAt)}`],
      middle: `${dayOffset(startAt, endAt)} malam`,
      to: [formatDay(endAt, true), `Check-out ${formatClock(endAt)}`],
    };
  }
  const days = dayOffset(startAt, endAt);
  return {
    from: [formatTime(startAt), fromCity ?? "Mulai"],
    middle: formatDuration(startAt, endAt),
    to: [formatTime(endAt), `${type === "TRANSPORT" ? city : "Selesai"}${days > 0 ? `, +${days} hari` : ""}`],
  };
}

function LegEnd({ end: [main, note], className }: { end: Leg["from"]; className?: string }) {
  return (
    <div className={cn("min-w-0", className)}>
      <p className="figures text-xl leading-tight font-semibold">{main}</p>
      <p className="text-[0.9375rem] leading-snug text-muted-foreground">{note}</p>
    </div>
  );
}

const OWNER = { TRANSPORT: "Penumpang", HOTEL: "Tamu", ATTRACTION: "Pengunjung" };
const NOTCH = "absolute size-5 rounded-full border bg-background";

interface TicketCardProps {
  item: PlanItem;
  holders: Plan["passengers"]; // pemilik tiket; lebih dari satu untuk hotel atau anak yang dipangku
  position?: string; // mis. "1 dari 4"
}

export function TicketCard({ item, holders, position }: TicketCardProps) {
  const isSafe = item.status === "ACTIVE";
  const { from, middle, to } = legOf(item);
  const kind = item.type === "HOTEL" ? "hotels" : item.mode ? MODE_KIND[item.mode] : "attractions";

  return (
    <div className="@container h-full">
      <article className="grid h-full overflow-hidden rounded-2xl border bg-card [print-color-adjust:exact] @lg:grid-cols-[minmax(0,1fr)_11.5rem]">
        <div className="flex flex-col">
          <div
            className={cn(
              "flex items-center gap-3 px-5 py-3 text-primary-foreground",
              isSafe ? "bg-primary" : "bg-destructive",
            )}
          >
            <KindIcon kind={kind} size={22} />
            <h3 className="min-w-0 flex-1 text-lg leading-snug tracking-tight">{itemName(item)}</h3>
            <p className="text-[0.9375rem]">{isSafe ? itemTypeLabel(item) : itemStatusMeta(item.status).label}</p>
          </div>

          <div className="flex flex-1 flex-col justify-between gap-5 p-5">
            <div className="space-y-4">
              <p>
                {item.type === "HOTEL" ? `${item.city}, ${item.quantity} kamar` : formatDay(item.startAt)}
                {item.type === "ATTRACTION" ? `, ${item.city}` : ""}
              </p>
              <div className="grid grid-cols-[auto_minmax(3rem,1fr)_auto] items-start gap-3">
                <LegEnd end={from} />
                <div className="pt-1 text-center text-sm leading-tight text-muted-foreground">
                  {middle}
                  <span aria-hidden="true" className="mt-1.5 block h-0.5 rounded-full bg-coast" />
                </div>
                <LegEnd end={to} className="text-right" />
              </div>
            </div>
            {holders.length ? (
              <div>
                <p className="text-[0.9375rem] text-muted-foreground">{OWNER[item.type]}</p>
                <ul>
                  {holders.map(({ fullName, age }, index) => (
                    <li key={index} className={item.type !== "HOTEL" && index > 0 ? undefined : "font-semibold"}>
                      {fullName}
                      <span className="font-normal text-muted-foreground">
                        , {age} tahun{item.type !== "HOTEL" && index > 0 ? ", dipangku" : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>

        {/* Sobekan: di bawah saat sempit, di samping saat lebar. Lekukannya menandai garis sobek. */}
        <div className="relative flex items-center justify-between gap-4 border-t-2 border-dashed border-input/50 bg-muted p-5 @lg:flex-col @lg:items-start @lg:border-t-0 @lg:border-l-2">
          <span aria-hidden="true" className={cn(NOTCH, "-top-2.75 -left-2.5 @lg:-left-2.75 @lg:-top-2.5")} />
          <span aria-hidden="true" className={cn(NOTCH, "-top-2.75 -right-2.5 @lg:top-auto @lg:right-auto @lg:-bottom-2.5 @lg:-left-2.75")} />
          <div>
            <p className="text-[0.9375rem] text-muted-foreground">Kode booking</p>
            <p className="text-xl font-semibold tracking-widest">{item.bookingCode ?? "Belum ada"}</p>
            {position ? <p className="mt-1 text-[0.9375rem]">Tiket {position}</p> : null}
          </div>
          {item.bookingCode ? <DecorativeQr seed={`${item.bookingCode}${position ?? ""}`} /> : null}
        </div>
      </article>
    </div>
  );
}
