// Modal E-Ticket / Boarding Pass digital dengan kode QR deterministik, rincian penumpang, dan status penjagaan.
"use client";

import type { Plan, PlanItem } from "@buywaee/contracts";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  BusIcon,
  HotelIcon,
  PlaneIcon,
  ShieldCheckIcon,
  TicketIcon,
  TrainIcon,
  WrenchIcon,
} from "@/components/ui/icons";
import { Modal } from "@/components/ui/modal";
import { JAVA_HUBS } from "@/lib/artwork";
import { formatDateId, formatDuration, formatRupiah, formatTimeWib, itemStatusMeta } from "@/lib/format";

interface TicketPassModalProps {
  plan: Plan | null;
  item: PlanItem | null;
  onClose: () => void;
}

// Pola QR SVG deterministik berdasarkan kode booking agar tampilan tiket terasa nyata tanpa dependency luar
function DeterministicQr({ seed }: { seed: string }) {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const size = 9;
  const cells: Array<{ x: number; y: number }> = [];
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const corner =
        (x < 3 && y < 3) || (x >= size - 3 && y < 3) || (x < 3 && y >= size - 3);
      const border =
        corner &&
        (x === 0 || x === 2 || x === size - 1 || x === size - 3 || y === 0 || y === 2 || y === size - 1 || y === size - 3);
      const center = corner && ((x === 1 && y === 1) || (x === size - 2 && y === 1) || (x === 1 && y === size - 2));
      const bit = ((hash >> ((x * 3 + y * 5) % 28)) ^ (x * 7 + y * 13)) & 1;
      if (border || center || (!corner && bit === 1)) {
        cells.push({ x, y });
      }
    }
  }

  return (
    <svg
      width="74"
      height="74"
      viewBox={`0 0 ${size * 8} ${size * 8}`}
      aria-label={`Kode QR tiket ${seed}`}
      className="rounded-lg bg-[#f4f7fb] p-1.5"
    >
      {cells.map((c) => (
        <rect key={`${c.x}-${c.y}`} x={c.x * 8 + 1} y={c.y * 8 + 1} width="6.5" height="6.5" rx="1" fill="#07080b" />
      ))}
    </svg>
  );
}

function ItemIcon({ item, size }: { item: PlanItem; size: number }) {
  if (item.type === "HOTEL") return <HotelIcon size={size} />;
  if (item.type === "ATTRACTION") return <TicketIcon size={size} />;
  if (/pesawat|air|na\s/i.test(item.title)) return <PlaneIcon size={size} />;
  if (/bus|sinar/i.test(item.title)) return <BusIcon size={size} />;
  return <TrainIcon size={size} />;
}

export function TicketPassModal({ plan, item, onClose }: TicketPassModalProps) {
  if (!plan || !item) return null;

  const st = itemStatusMeta(item.status);
  const isReturn = item.type === "TRANSPORT" && Boolean(item.dependsOnItemId);
  const fromCode = JAVA_HUBS[(isReturn ? plan.to : plan.from).toLowerCase()]?.code ?? "JKT";
  const toCode = JAVA_HUBS[(isReturn ? plan.from : plan.to).toLowerCase()]?.code ?? "YOG";
  const code = item.bookingCode ?? "DRAF";

  return (
    <Modal open={Boolean(item)} onClose={onClose} title="E-Ticket Keluarga">
      <div className="space-y-4">
        {/* Badan tiket berlekuk (perforated stub) */}
        <div className="surface-focal relative overflow-hidden rounded-2xl">
          <div className="space-y-4 p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="surface-inset flex h-9 w-9 items-center justify-center rounded-xl text-[var(--earth-bright)]">
                  <ItemIcon item={item} size={17} />
                </span>
                <div>
                  <p className="text-[11px] font-medium text-[var(--ink-3)]">
                    {item.type === "TRANSPORT"
                      ? isReturn
                        ? "Transportasi Pulang"
                        : "Transportasi Pergi"
                      : item.type === "HOTEL"
                        ? "Voucher Penginapan"
                        : "Tiket Wisata"}
                  </p>
                  <p className="text-[14px] font-bold text-[var(--ink-1)]">{item.title}</p>
                </div>
              </div>
              <Badge tone={st.tone}>{st.label}</Badge>
            </div>

            {item.type === "TRANSPORT" ? (
              <div className="surface-inset flex items-center justify-between gap-2 rounded-xl px-4 py-3.5">
                <div>
                  <p className="font-mono text-xl font-bold text-[var(--ink-1)]">{fromCode}</p>
                  <p className="tabular font-mono text-[12px] text-[var(--earth-bright)]">
                    {formatTimeWib(item.startAt)}
                  </p>
                </div>
                <div className="flex flex-1 flex-col items-center px-2">
                  <span className="tabular font-mono text-[10px] text-[var(--ink-3)]">
                    {formatDuration(item.startAt, item.endAt)}
                  </span>
                  <div className="mt-1 flex w-full items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--earth)]" />
                    <span className="h-px flex-1 border-t border-dashed border-[var(--hairline-strong)]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--earth-bright)]" />
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-mono text-xl font-bold text-[var(--ink-1)]">{toCode}</p>
                  <p className="tabular font-mono text-[12px] text-[var(--earth-bright)]">
                    {formatTimeWib(item.endAt)}
                  </p>
                </div>
              </div>
            ) : (
              <div className="surface-inset grid grid-cols-2 gap-3 rounded-xl px-4 py-3 text-[12px]">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[var(--ink-3)]">Mulai</p>
                  <p className="tabular mt-0.5 font-mono font-semibold text-[var(--ink-1)]">
                    {formatDateId(item.startAt.slice(0, 10))}
                  </p>
                  <p className="tabular font-mono text-[11px] text-[var(--earth-bright)]">
                    {formatTimeWib(item.startAt)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] uppercase tracking-wider text-[var(--ink-3)]">Selesai</p>
                  <p className="tabular mt-0.5 font-mono font-semibold text-[var(--ink-1)]">
                    {formatDateId(item.endAt.slice(0, 10))}
                  </p>
                  <p className="tabular font-mono text-[11px] text-[var(--earth-bright)]">
                    {formatTimeWib(item.endAt)}
                  </p>
                </div>
              </div>
            )}

            {item.statusReason ? (
              <div className="rounded-xl border border-[var(--warn-line)] bg-[var(--warn-wash)] px-3.5 py-2.5 text-[12px] text-[var(--warn-ink)]">
                {item.statusReason}
              </div>
            ) : null}
          </div>

          {/* Garis sobekan tiket dengan lekukan kiri-kanan */}
          <div className="relative flex items-center">
            <span className="h-5 w-2.5 rounded-r-full bg-[var(--crater)]" aria-hidden="true" />
            <div className="flex-1 border-t border-dashed border-[var(--hairline-strong)]" />
            <span className="h-5 w-2.5 rounded-l-full bg-[var(--crater)]" aria-hidden="true" />
          </div>

          {/* Bagian bawah tiket: kode booking + QR + daftar penumpang */}
          <div className="flex items-center justify-between gap-4 p-5">
            <div className="min-w-0 space-y-2">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[var(--ink-3)]">Kode Booking</p>
                <p className="font-mono text-lg font-bold tracking-[0.14em] text-[var(--ink-1)]">{code}</p>
              </div>
              <div className="text-[11px] text-[var(--ink-2)]">
                <p>
                  {item.quantity} {item.type === "HOTEL" ? "kamar keluarga" : "penumpang"} ·{" "}
                  <span className="tabular font-mono text-[var(--ink-1)]">{formatRupiah(item.price)}</span>
                </p>
                {plan.passengers.length > 0 ? (
                  <p className="mt-0.5 truncate text-[var(--ink-3)]">
                    {plan.passengers.map((p) => p.fullName.split(" ")[0]).join(", ")}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="shrink-0">
              <DeterministicQr seed={`${code}-${item.id}`} />
            </div>
          </div>
        </div>

        {/* Status penjagaan & aksi cepat */}
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-[12px] text-[var(--ink-3)]">
            <ShieldCheckIcon size={14} className="text-[var(--earth)]" />
            {item.status === "ACTIVE" ? "Dijaga otomatis" : "Perlu tindak lanjut"}
          </span>

          {plan.status === "DISRUPTED" ? (
            <Link href={`/trips/${plan.id}/repair`} onClick={onClose}>
              <Button variant="danger" size="sm">
                <WrenchIcon size={13} />
                Buka Perbaikan
              </Button>
            </Link>
          ) : (
            <Button variant="secondary" size="sm" onClick={onClose}>
              Tutup
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
