// Status tiap pesanan setelah ada gangguan: yang terganggu, ikut terdampak, dan tetap aman.
import type { PlanItem } from "@buywaee/contracts";
import { Badge } from "@/components/ui/badge";
import { itemName, itemStatusMeta } from "@/lib/format";

export function ImpactList({ items, withReasons }: { items: PlanItem[]; withReasons: boolean }) {
  return (
    <ul aria-label="Dampak ke pesanan" className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,12.5rem),1fr))] gap-2">
      {items.map((item) => {
        const status = itemStatusMeta(item.status);
        return (
          <li key={item.id} className="rounded-xl bg-card px-4 py-3 text-[0.9375rem] leading-snug">
            <p className="flex items-start justify-between gap-2 font-semibold">
              {item.type === "HOTEL" ? item.title.split(",")[0] : itemName(item)}
              <Badge tone={status.tone}>{status.label}</Badge>
            </p>
            {item.statusReason && withReasons ? <p className="mt-1 text-muted-foreground">{item.statusReason}</p> : null}
          </li>
        );
      })}
    </ul>
  );
}
