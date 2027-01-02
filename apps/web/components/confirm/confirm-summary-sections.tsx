// Isi yang disetujui: semua pesanan, perubahan sebelum dan sesudah, atau pesanan yang dananya dikembalikan.
"use client";

import type { Plan, PlanItem, RepairOption } from "@buywaee/contracts";
import { useState, type ReactNode } from "react";
import { ItemSwapDialog } from "@/components/plan/item-swap-dialog";
import { formatRupiah, itemName, itemSchedule } from "@/lib/format";
import { isCurrent } from "@/lib/plan-items";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="title-md mb-3">{title}</h2>
      <ul>{children}</ul>
    </section>
  );
}

function ItemRow({ item, action }: { item: PlanItem; action?: ReactNode }) {
  return (
    <li className="flex items-center justify-between gap-4 border-t py-3.5">
      <div className="min-w-0">
        <p className="font-semibold">{itemName(item)}</p>
        <p className="text-[0.9375rem] text-muted-foreground">{itemSchedule(item)}</p>
      </div>
      <div className="flex shrink-0 items-center gap-4">
        <span className="figures">{formatRupiah(item.price)}</span>
        {action}
      </div>
    </li>
  );
}

export function PaySummary({ plan, onUpdated }: { plan: Plan; onUpdated: (plan: Plan) => void }) {
  const [swapping, setSwapping] = useState<PlanItem | null>(null);
  return (
    <>
      <Section title="Pesanan">
        {plan.items.filter(isCurrent).map((item) => (
          <ItemRow
            key={item.id}
            item={item}
            action={
              <button
                type="button"
                aria-label={`Ganti ${itemName(item)}`}
                onClick={() => setSwapping(item)}
                className="-mr-2 min-h-11 rounded-lg px-2 font-semibold text-primary hover:bg-muted hover:text-foreground"
              >
                Ganti
              </button>
            }
          />
        ))}
      </Section>
      <ItemSwapDialog plan={plan} item={swapping} onClose={() => setSwapping(null)} onUpdated={onUpdated} />
    </>
  );
}

export function RepairSummary({ plan, option }: { plan: Plan; option: RepairOption }) {
  const changed = new Set(option.changes.map(({ itemId }) => itemId));
  const unchanged = plan.items.filter((item) => isCurrent(item) && !changed.has(item.id));
  return (
    <>
      {option.changes.length ? (
        <Section title="Yang berubah">
          {option.changes.map(({ itemId, before, after, newPrice, fee }) => (
            <li key={itemId} className="grid gap-x-8 gap-y-3 border-t py-4 sm:grid-cols-2">
              <div>
                <p className="text-[0.9375rem] text-muted-foreground">Sebelum</p>
                <p className="text-muted-foreground line-through">{before}</p>
              </div>
              <div>
                <p className="text-[0.9375rem] text-muted-foreground">Sesudah</p>
                <p className="font-semibold text-primary">{after}</p>
                <p className="text-[0.9375rem]">
                  {formatRupiah(newPrice)}
                  {fee ? `, ditambah biaya ubah ${formatRupiah(fee)}` : ""}
                </p>
              </div>
            </li>
          ))}
        </Section>
      ) : null}
      <Section title={option.changes.length ? "Yang tetap" : "Semua pesanan tetap"}>
        {unchanged.map((item) => (
          <ItemRow key={item.id} item={item} />
        ))}
      </Section>
    </>
  );
}

export function RefundSummary({ plan, canceled }: { plan: Plan; canceled: PlanItem }) {
  return (
    <>
      <Section title="Dibatalkan">
        <ItemRow item={canceled} />
        <li>
          Setelah ini tidak ada kendaraan dari {canceled.fromCity} ke {canceled.city} di rencana Anda.
        </li>
      </Section>
      <Section title="Tetap berjalan">
        {plan.items
          .filter((item) => isCurrent(item) && item.id !== canceled.id)
          .map((item) => (
            <ItemRow key={item.id} item={item} />
          ))}
      </Section>
    </>
  );
}
