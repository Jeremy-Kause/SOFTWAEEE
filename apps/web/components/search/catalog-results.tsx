// Daftar kartu hasil pencarian katalog transportasi, hotel, dan tempat wisata dengan status muat, kosong, dan galat.
"use client";

import type { Attraction, Room, Transport } from "@buywaee/contracts";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BusIcon, PlaneIcon, PlusIcon, StarIcon, TrainIcon } from "@/components/ui/icons";
import { Skeleton } from "@/components/ui/skeleton";
import type { ResourceSlice } from "@/hooks/use-catalog-search";
import { formatDuration, formatRupiah, formatTime } from "@/lib/format";

interface CatalogResultsProps {
  tab: "TRANSPORT" | "HOTEL" | "ATTRACTION";
  peopleCount: number;
  replacingMode: boolean;
  submitting: boolean;
  transports: ResourceSlice<Transport>;
  hotels: ResourceSlice<Room>;
  attractions: ResourceSlice<Attraction>;
  onSelectTransport: (transport: Transport) => void;
  onSelectRoom: (room: Room) => void;
  onSelectAttraction: (attraction: Attraction) => void;
}

function LoadingRows() {
  return (
    <>
      <Skeleton className="h-24 w-full rounded-2xl" />
      <Skeleton className="h-24 w-full rounded-2xl" />
    </>
  );
}

export function CatalogResults({
  tab,
  peopleCount,
  replacingMode,
  submitting,
  transports,
  hotels,
  attractions,
  onSelectTransport,
  onSelectRoom,
  onSelectAttraction,
}: CatalogResultsProps) {
  if (tab === "TRANSPORT") {
    return (
      <div className="space-y-2.5">
        {transports.loading ? (
          <LoadingRows />
        ) : transports.error ? (
          <Alert tone="danger">{transports.error}</Alert>
        ) : transports.items.length === 0 ? (
          <Card className="p-8 text-center text-[13px] text-[var(--ink-3)]">
            Tidak ada jadwal transportasi tersedia untuk rute dan tanggal ini.
          </Card>
        ) : (
          transports.items.map((t) => {
            const ModeIcon = t.mode === "PLANE" ? PlaneIcon : t.mode === "BUS" ? BusIcon : TrainIcon;
            return (
              <Card key={t.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="surface-inset mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[var(--earth)]">
                    <ModeIcon size={17} />
                  </span>
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[14px] font-semibold text-[var(--ink-1)]">
                        {t.operator} · {t.code}
                      </span>
                      <Badge tone="neutral">{t.class}</Badge>
                      <span className="tabular font-mono text-[11px] text-[var(--safe-ink)]">{t.seatsLeft} kursi</span>
                    </div>
                    <p className="tabular font-mono text-[12px] text-[var(--ink-2)]">
                      {formatTime(t.departAt)} → {formatTime(t.arriveAt)} ({formatDuration(t.departAt, t.arriveAt)})
                    </p>
                    <p className="text-[11px] text-[var(--ink-3)]">
                      {t.from} → {t.to}
                      {t.via.length > 0 ? ` · lewat ${t.via.join(", ")}` : ""}
                    </p>
                    <p className="text-[11px] text-[var(--ink-4)]">{t.facilities.join(" · ")}</p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-4 border-t border-[var(--hairline)] pt-3 sm:border-t-0 sm:pt-0">
                  <div className="sm:text-right">
                    <p className="tabular font-mono text-[15px] font-bold text-[var(--ink-1)]">
                      {formatRupiah(t.totalPrice)}
                    </p>
                    <p className="tabular font-mono text-[10px] text-[var(--ink-4)]">
                      {formatRupiah(t.price)} × {peopleCount}
                    </p>
                  </div>
                  <Button size="sm" disabled={submitting} onClick={() => onSelectTransport(t)}>
                    <PlusIcon size={13} />
                    {replacingMode ? "Pilih" : "Tambah"}
                  </Button>
                </div>
              </Card>
            );
          })
        )}
      </div>
    );
  }

  if (tab === "HOTEL") {
    return (
      <div className="space-y-2.5">
        {hotels.loading ? (
          <LoadingRows />
        ) : hotels.error ? (
          <Alert tone="danger">{hotels.error}</Alert>
        ) : hotels.items.length === 0 ? (
          <Card className="p-8 text-center text-[13px] text-[var(--ink-3)]">
            Tidak ada kamar hotel tersedia untuk kota dan tanggal menginap ini.
          </Card>
        ) : (
          hotels.items.map((r) => (
            <Card key={r.roomId} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-[14px] font-semibold text-[var(--ink-1)]">{r.hotel}</h3>
                  <Badge tone="earth">{r.room}</Badge>
                  <Badge tone="neutral">{r.type}</Badge>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--warn-ink)]">
                    <StarIcon size={11} />
                    {r.stars}
                  </span>
                  {r.rating !== null ? (
                    <span className="tabular font-mono text-[11px] text-[var(--safe-ink)]">Nilai {r.rating}/5</span>
                  ) : null}
                </div>
                <p className="text-[12px] text-[var(--ink-3)]">{r.description}</p>
                <p className="tabular text-[12px] text-[var(--ink-2)]">
                  Area {r.area} · {r.roomsNeeded} kamar (sisa {r.roomsLeft})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {r.facilities.map((f) => (
                    <span key={f} className="surface-inset rounded px-2 py-0.5 text-[10px] text-[var(--ink-3)]">
                      {f}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex shrink-0 items-center justify-between gap-4 border-t border-[var(--hairline)] pt-3 sm:border-t-0 sm:pt-0">
                <p className="tabular font-mono text-[15px] font-bold text-[var(--ink-1)]">
                  {formatRupiah(r.totalPrice)}
                </p>
                <Button size="sm" onClick={() => onSelectRoom(r)}>
                  <PlusIcon size={13} />
                  Pilih
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {attractions.loading ? (
        <LoadingRows />
      ) : attractions.error ? (
        <Alert tone="danger">{attractions.error}</Alert>
      ) : attractions.items.length === 0 ? (
        <Card className="p-8 text-center text-[13px] text-[var(--ink-3)]">
          Tidak ada tempat wisata buka pada tanggal tersebut.
        </Card>
      ) : (
        attractions.items.map((a) => (
          <Card key={a.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-[14px] font-semibold text-[var(--ink-1)]">{a.name}</h3>
                <span className="tabular font-mono text-[11px] text-[var(--ink-3)]">
                  {a.openTime}–{a.closeTime}
                </span>
              </div>
              <p className="text-[12px] text-[var(--ink-2)]">{a.description}</p>
            </div>

            <div className="flex shrink-0 items-center justify-between gap-4 border-t border-[var(--hairline)] pt-3 sm:border-t-0 sm:pt-0">
              <div className="sm:text-right">
                <p className="tabular font-mono text-[15px] font-bold text-[var(--ink-1)]">
                  {formatRupiah(a.totalPrice)}
                </p>
                <p className="tabular font-mono text-[10px] text-[var(--ink-4)]">
                  {formatRupiah(a.price)} × {peopleCount}
                </p>
              </div>
              <Button size="sm" onClick={() => onSelectAttraction(a)}>
                <PlusIcon size={13} />
                Tambah
              </Button>
            </div>
          </Card>
        ))
      )}
    </div>
  );
}
