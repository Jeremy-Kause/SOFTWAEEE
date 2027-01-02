// Bagian rincian konfirmasi untuk pembayaran bundle, perbandingan perbaikan sebelum/sesudah, dan refund 100%.
"use client";

import type { PlanItem, RepairOption } from "@buywaee/contracts";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { CheckCircleIcon, UsersIcon } from "@/components/ui/icons";
import { InputField } from "@/components/ui/input";
import { formatPriceDiff, formatRupiah, formatShortDateTime, repairLabelMeta } from "@/lib/format";

interface ConfirmSummarySectionsProps {
  mode: "pay" | "repair" | "refund";
  activeItems: PlanItem[];
  passengers: Array<{ fullName: string; age: string }>;
  onChangePassenger: (index: number, field: "fullName" | "age", value: string) => void;
  repairOption?: RepairOption;
  untouchedItems: PlanItem[];
  disruptedItem: PlanItem | null;
}

export function ConfirmSummarySections({
  mode,
  activeItems,
  passengers,
  onChangePassenger,
  repairOption,
  untouchedItems,
  disruptedItem,
}: ConfirmSummarySectionsProps) {
  if (mode === "pay") {
    return (
      <>
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-[var(--hairline)] px-5 py-3.5">
            <h2 className="text-[14px] font-semibold text-[var(--ink-1)]">Rincian Bundle</h2>
            <span className="font-mono text-[11px] text-[var(--ink-3)]">{activeItems.length} item</span>
          </div>
          <div className="divide-y divide-[var(--hairline)]">
            {activeItems.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-3 px-5 py-3.5">
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-[var(--ink-1)]">{item.title}</p>
                  <p className="tabular mt-0.5 font-mono text-[11px] text-[var(--ink-3)]">
                    {formatShortDateTime(item.startAt)} · {item.quantity}{" "}
                    {item.type === "HOTEL" ? "kamar" : "orang"}
                    {item.type === "TRANSPORT" ? "" : ` · ${item.city}`}
                  </p>
                </div>
                <span className="tabular shrink-0 font-mono text-[13px] font-semibold text-[var(--ink-1)]">
                  {formatRupiah(item.price)}
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <UsersIcon size={15} className="text-[var(--earth)]" />
              <h2 className="text-[14px] font-semibold text-[var(--ink-1)]">Data Penumpang</h2>
            </div>
            <span className="text-[11px] text-[var(--ink-3)]">Tanpa NIK/paspor</span>
          </div>

          <div className="space-y-2.5">
            {passengers.map((passenger, idx) => (
              <div key={idx} className="surface-inset grid gap-3 rounded-xl p-3.5 sm:grid-cols-12">
                <div className="sm:col-span-8">
                  <InputField
                    id={`pax-name-${idx}`}
                    label={`Penumpang ${idx + 1}`}
                    value={passenger.fullName}
                    onChange={(e) => onChangePassenger(idx, "fullName", e.target.value)}
                    required
                  />
                </div>
                <div className="sm:col-span-4">
                  <InputField
                    id={`pax-age-${idx}`}
                    label="Usia (thn)"
                    type="number"
                    min={0}
                    max={120}
                    value={passenger.age}
                    onChange={(e) => onChangePassenger(idx, "age", e.target.value)}
                    required
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </>
    );
  }

  if (mode === "repair" && repairOption) {
    return (
      <>
        <Card highlighted className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--hairline)] px-5 py-4">
            <h2 className="text-[15px] font-bold text-[var(--ink-1)]">{repairLabelMeta(repairOption.label).title}</h2>
            <Badge tone={repairOption.priceDiff <= 0 ? "safe" : "warn"}>
              {formatPriceDiff(repairOption.priceDiff)}
            </Badge>
          </div>

          <div className="space-y-3 p-5">
            {repairOption.changes.length > 0 ? (
              repairOption.changes.map((change) => (
                <div key={change.itemId} className="grid gap-2.5 sm:grid-cols-2">
                  <div className="rounded-xl border border-[var(--danger-line)] bg-[var(--danger-wash)] p-3.5">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--danger-ink)]">
                      Sebelum
                    </span>
                    <p className="mt-1 text-[13px] text-[var(--ink-2)] line-through">{change.before}</p>
                  </div>
                  <div className="rounded-xl border border-[var(--safe-line)] bg-[var(--safe-wash)] p-3.5">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--safe-ink)]">
                      Sesudah
                    </span>
                    <p className="mt-1 text-[13px] font-semibold text-[var(--ink-1)]">{change.after}</p>
                    {change.fee > 0 ? (
                      <p className="tabular mt-1 font-mono text-[11px] text-[var(--warn-ink)]">
                        Biaya ubah {formatRupiah(change.fee)}
                      </p>
                    ) : null}
                  </div>
                </div>
              ))
            ) : (
              <Alert tone="safe">Jadwal berlanjut tanpa ubahan pesanan.</Alert>
            )}
          </div>
        </Card>

        {untouchedItems.length > 0 ? (
          <Card className="overflow-hidden">
            <div className="flex items-center gap-2 border-b border-[var(--hairline)] px-5 py-3.5">
              <CheckCircleIcon size={15} className="text-[var(--safe-ink)]" />
              <h2 className="text-[13px] font-semibold text-[var(--ink-1)]">Tetap Aman ({untouchedItems.length})</h2>
            </div>
            <div className="divide-y divide-[var(--hairline)]">
              {untouchedItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-2 px-5 py-3 text-[12px]">
                  <span className="text-[var(--ink-2)]">{item.title}</span>
                  <Badge tone="safe">Tidak berubah</Badge>
                </div>
              ))}
            </div>
          </Card>
        ) : null}
      </>
    );
  }

  return (
    <Card className="space-y-4 border-[var(--danger-line)] p-5">
      <h2 className="text-[15px] font-semibold text-[var(--ink-1)]">Kembalikan Dana Pesanan Terganggu</h2>
      <p className="text-[13px] text-[var(--ink-2)]">
        Hanya pesanan terganggu yang dibatalkan dengan pengembalian dana 100%. Pesanan lain tetap aktif.
      </p>
      {disruptedItem ? (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--danger-line)] bg-[var(--danger-wash)] p-4">
          <div>
            <p className="text-[13px] font-semibold text-[var(--ink-1)]">{disruptedItem.title}</p>
            <p className="text-[11px] text-[var(--danger-ink)]">Refund 100%</p>
          </div>
          <span className="tabular font-mono text-[15px] font-bold text-[var(--safe-ink)]">
            +{formatRupiah(disruptedItem.price)}
          </span>
        </div>
      ) : null}
    </Card>
  );
}
