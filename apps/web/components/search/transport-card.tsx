// Satu jadwal kereta, pesawat, atau bus: siapa, kapan, dari mana, detail khas modanya, dan harganya.
import type { Transport } from "@buywaee/contracts";
import { KindIcon } from "@/components/search/kind-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MODE_KIND } from "@/lib/catalog-kinds";
import { dayOffset, formatClock, formatDuration, formatRupiah, formatZone } from "@/lib/format";
import { stationCode } from "@/lib/stations";
import { transportDetails } from "@/lib/transport-details";
import { cn } from "@/lib/utils";

const LOW_SEATS = 10;
const SMALL = "text-sm font-medium tracking-normal whitespace-nowrap text-muted-foreground";

interface TransportCardProps {
  transport: Transport;
  isCheapest: boolean;
  selected: boolean;
  disabled?: boolean;
  onSelect: () => void;
}

function Stop({ time, name, days = 0 }: { time: string; name: string; days?: number }) {
  const code = stationCode(name);
  return (
    <div className="min-w-0">
      {/* "+1 hari" turun ke baris berikutnya kalau kolomnya sempit */}
      <p className="figures text-[1.625rem] leading-tight font-semibold">
        <span className="whitespace-nowrap">
          {formatClock(time)}
          <span className={cn(SMALL, "ml-1.5")}>{formatZone(time)}</span>
        </span>{" "}
        {days > 0 ? <span className={SMALL}>+{days} hari</span> : null}
      </p>
      <p className="text-[0.9375rem] leading-snug text-muted-foreground">
        {code ? <span className="font-semibold text-foreground">{code} </span> : null}
        {name}
      </p>
    </div>
  );
}

export function TransportCard({ transport, isCheapest, selected, disabled, onSelect }: TransportCardProps) {
  const { mode, operator, code, via, from, to, departAt, arriveAt, price, totalPrice, seatsLeft } = transport;
  const route = via.length ? `lewat ${via.join(", ")}` : "langsung";

  return (
    <article
      className={cn(
        "grid items-center gap-x-8 gap-y-4 rounded-2xl border-2 bg-card p-5 sm:px-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1.5fr)_auto]",
        selected ? "border-primary" : "border-card",
      )}
    >
      <div className="flex min-w-0 items-center gap-3.5">
        <span className="flex size-13 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
          <KindIcon kind={MODE_KIND[mode]} size={28} />
        </span>
        <div className="min-w-0 leading-snug">
          <h3 className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[1.0625rem]">
            {operator}
            {isCheapest ? <Badge tone="info">Termurah</Badge> : null}
          </h3>
          <p className="text-[0.9375rem]">
            {code}, {transport.class}
          </p>
          <p className="text-[0.9375rem] text-muted-foreground">{transportDetails(transport).join(", ")}</p>
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_minmax(4.5rem,1fr)_minmax(0,1fr)] gap-x-3.5">
        <Stop time={departAt} name={from} />
        <div className="text-center text-sm leading-tight text-muted-foreground">
          {formatDuration(departAt, arriveAt)}
          <span aria-hidden="true" className="my-1.5 block h-0.5 rounded-full bg-coast" />
          {route}
        </div>
        <Stop time={arriveAt} name={to} days={dayOffset(departAt, arriveAt)} />
      </div>

      <div className="flex items-center justify-between gap-5 max-lg:border-t max-lg:pt-4 lg:text-right">
        <div>
          <p className="figures text-[1.625rem] leading-tight font-semibold whitespace-nowrap text-primary">
            {formatRupiah(totalPrice)}
          </p>
          <p className="text-[0.9375rem] whitespace-nowrap text-muted-foreground">{formatRupiah(price)} per orang</p>
          {seatsLeft <= LOW_SEATS ? <p className="text-[0.9375rem] font-semibold text-destructive">Sisa {seatsLeft} kursi</p> : null}
        </div>
        <Button
          variant={selected ? "outline" : "primary"}
          disabled={disabled}
          onClick={onSelect}
          aria-pressed={selected}
          aria-label={`Pilih ${code}, berangkat ${formatClock(departAt)}`}
          className="min-w-28"
        >
          {selected ? "Dipilih" : "Pilih"}
        </Button>
      </div>
    </article>
  );
}
