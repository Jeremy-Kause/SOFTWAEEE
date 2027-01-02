// Ganti atau hapus satu pesanan di draf, dengan pilihan dari katalog untuk kota dan tanggal yang sama.
"use client";

import type { Plan, PlanItem, PlanItemInput } from "@buywaee/contracts";
import { useState } from "react";
import { CatalogResults } from "@/components/search/catalog-results";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Tabs } from "@/components/ui/tabs";
import { useAttractions, useRooms, useTransports } from "@/hooks/use-catalog-search";
import { useSession } from "@/hooks/use-session";
import { isApiClientError, updatePlan } from "@/lib/api-client";
import {
  countBillablePeople,
  formatPriceDiff,
  formatRupiah,
  formatTimeRange,
  itemName,
  itemSchedule,
  itemTypeLabel,
  travelModeLabel,
} from "@/lib/format";
import { replaceItem } from "@/lib/plan-items";
import { cityId } from "@/lib/plan-route";
import { modesBetween } from "@/lib/stations";
import { cn } from "@/lib/utils";

interface ItemSwapDialogProps {
  plan: Plan;
  item: PlanItem | null; // null berarti tertutup
  onClose: () => void;
  onUpdated: (plan: Plan) => void;
}

interface Option {
  title: string;
  detail: string;
  price: number;
  input: PlanItemInput;
}

function SwapOptions({ plan, item, onClose, onUpdated }: ItemSwapDialogProps & { item: PlanItem }) {
  const { cities } = useSession();
  const [mode, setMode] = useState(item.mode ?? "TRAIN");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const people = countBillablePeople(plan.adults, plan.childAges);
  const city = cityId(cities, item.city);
  const from = cityId(cities, item.fromCity ?? plan.from);
  const [start, end] = [item.startAt.slice(0, 10), item.endAt.slice(0, 10)];

  const transports = useTransports(item.type === "TRANSPORT" ? { from, to: city, date: start, people, mode } : null);
  const rooms = useRooms(item.type === "HOTEL" ? { city, checkIn: start, checkOut: end, people } : null);
  const places = useAttractions(item.type === "ATTRACTION" ? { city, date: start, people } : null);
  const { loading, error: loadError, reload } = { TRANSPORT: transports, HOTEL: rooms, ATTRACTION: places }[item.type];

  const options: Option[] = [
    ...transports.items.map((transport) => ({
      title: `${transport.code}, ${transport.class}`,
      detail: `${formatTimeRange(transport.departAt, transport.arriveAt)}, ${transport.operator}`,
      price: transport.totalPrice,
      input: { type: "TRANSPORT" as const, refId: transport.id },
    })),
    ...rooms.items.map((room) => ({
      title: `${room.hotel}, ${room.room}`,
      detail: `${room.area}, bintang ${room.stars}, ${room.roomsNeeded} kamar`,
      price: room.totalPrice,
      input: { type: "HOTEL" as const, refId: room.roomId, checkIn: start, checkOut: end },
    })),
    ...places.items.map((place) => ({
      title: place.name,
      detail: place.description,
      price: place.totalPrice,
      input: { type: "ATTRACTION" as const, refId: place.id, date: start },
    })),
  ];

  const save = async (replacement: PlanItemInput | null) => {
    setError(null);
    setSaving(true);
    try {
      onUpdated(await updatePlan(plan.id, { items: replaceItem(plan.items, item.id, replacement) }));
      onClose();
    } catch (err: unknown) {
      setError(isApiClientError(err) ? err.message : "Pesanan belum bisa diganti. Coba lagi.");
      setSaving(false);
    }
  };

  const modes = modesBetween(from, city);
  return (
    <div className="space-y-4">
      {error ? <Alert tone="danger">{error}</Alert> : null}
      {item.type === "TRANSPORT" && modes.length > 1 ? (
        <Tabs
          ariaLabel="Naik apa"
          value={mode}
          onChange={setMode}
          options={modes.map((value) => ({ value, label: travelModeLabel(value) }))}
        />
      ) : null}

      <CatalogResults
        loading={loading}
        error={loadError}
        onRetry={reload}
        isEmpty={options.length === 0}
        empty={<p>Tidak ada pilihan lain di tanggal itu.</p>}
      >
        <ul className="space-y-2">
          {options.map(({ title, detail, price, input }) => {
            const isCurrent = input.refId === item.refId;
            return (
              <li key={input.refId}>
                <button
                  type="button"
                  disabled={saving || isCurrent}
                  aria-current={isCurrent ? "true" : undefined}
                  onClick={() => void save(input)}
                  className={cn(
                    "flex w-full items-center justify-between gap-4 rounded-xl border px-4 py-3 text-left leading-snug",
                    isCurrent ? "border-primary bg-secondary" : "hover:border-primary disabled:text-muted-foreground",
                  )}
                >
                  <span className="min-w-0">
                    <span className="block font-semibold">{title}</span>
                    <span className="block text-[0.9375rem] text-muted-foreground">{detail}</span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="figures block font-semibold">{formatRupiah(price)}</span>
                    <span className="block text-[0.9375rem] text-muted-foreground">
                      {isCurrent ? "Dipilih" : formatPriceDiff(price - item.price).replace("Kembali", "Hemat").replace("Tanpa biaya tambahan", "Sama")}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </CatalogResults>

      {item.type === "TRANSPORT" ? null : (
        <Button variant="danger" size="sm" disabled={saving} onClick={() => void save(null)}>
          Hapus {itemTypeLabel(item).toLowerCase()} ini
        </Button>
      )}
    </div>
  );
}

export function ItemSwapDialog({ plan, item, onClose, onUpdated }: ItemSwapDialogProps) {
  return (
    <Modal
      open={item !== null}
      onClose={onClose}
      title={item ? `Ganti ${itemName(item)}` : ""}
      description={item ? itemSchedule(item) : undefined}
      className="sm:max-w-xl"
    >
      {item ? <SwapOptions key={item.id} plan={plan} item={item} onClose={onClose} onUpdated={onUpdated} /> : null}
    </Modal>
  );
}
