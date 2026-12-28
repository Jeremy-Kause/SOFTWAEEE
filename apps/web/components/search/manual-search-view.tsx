// Halaman Cari & Pesan terhubung langsung ke GET /api/cities, /api/transports, /api/hotels, /api/attractions, dan POST /api/plans.
"use client";

import type { Attraction, PlanItem, planItemInputSchema, Room, Transport } from "@buywaee/contracts";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { AuthRequiredCard } from "@/components/auth/auth-required-card";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  AlertTriangleIcon,
  ArrowRightIcon,
  BusIcon,
  CheckCircleIcon,
  HotelIcon,
  LockIcon,
  PlaneIcon,
  PlusIcon,
  RefreshIcon,
  StarIcon,
  TicketIcon,
  TrainIcon,
  TrashIcon,
} from "@/components/ui/icons";
import { InputField, SelectField } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs } from "@/components/ui/tabs";
import { useCatalogSearch } from "@/hooks/use-catalog-search";
import { usePlan } from "@/hooks/use-plan";
import { useSession } from "@/hooks/use-session";
import { createManualPlan, createPlanRepairs, isApiClientError } from "@/lib/api-client";
import { formatDuration, formatRupiah, formatTimeWib, travelModeLabel } from "@/lib/format";

type SearchTab = "TRANSPORT" | "HOTEL" | "ATTRACTION";
type PlanItemInput = ReturnType<typeof planItemInputSchema.parse>;

interface BasketEntry {
  preview: PlanItem;
  input: PlanItemInput;
}

function nextDateIso(dateIso: string): string {
  const ms = Date.parse(`${dateIso}T12:00:00Z`);
  if (Number.isNaN(ms)) return dateIso;
  return new Date(ms + 86_400_000).toISOString().slice(0, 10);
}

function detectScheduleIssue(entries: BasketEntry[]): string | null {
  const firstTransport = entries.find((e) => e.preview.type === "TRANSPORT")?.preview;
  if (!firstTransport) return null;
  const arriveMs = Date.parse(firstTransport.endAt);
  for (const entry of entries) {
    if (entry.preview.id === firstTransport.id) continue;
    if (entry.preview.type === "ATTRACTION" && Date.parse(entry.preview.startAt) < arriveMs) {
      return `Jam buka ${entry.preview.title.split("·")[0].trim()} lebih awal dari jam tiba transportasi.`;
    }
  }
  return null;
}

export function ManualSearchView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const replaceForPlanId = searchParams.get("replaceFor");
  const initialTo = searchParams.get("to") ?? "yogyakarta";

  const { loading: sessionLoading, user, cities, refreshPlans } = useSession();
  const { plan: replacingPlan } = usePlan(replaceForPlanId, Boolean(user && replaceForPlanId));

  const [tab, setTab] = useState<SearchTab>("TRANSPORT");
  const [fromCity, setFromCity] = useState("jakarta");
  const [toCity, setToCity] = useState(initialTo);
  const [startDate, setStartDate] = useState("2027-02-05");
  const [endDate, setEndDate] = useState("2027-02-07");
  const [people, setPeople] = useState("4");
  const [modeFilter, setModeFilter] = useState<"ALL" | "TRAIN" | "BUS" | "PLANE">("ALL");
  const [basket, setBasket] = useState<BasketEntry[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const seqRef = useRef(1);

  const peopleCount = Math.max(1, Math.min(6, Number(people) || 4));
  const { transports, hotels, attractions, reload } = useCatalogSearch({
    enabled: Boolean(user),
    from: fromCity,
    to: toCity,
    startDate,
    endDate,
    people: peopleCount,
    mode: modeFilter === "ALL" ? undefined : modeFilter,
    includeHotelsAndAttractions: !replaceForPlanId,
  });

  if (sessionLoading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-10 w-48 rounded-xl" />
        <Skeleton className="h-24 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="py-8">
        <AuthRequiredCard
          title="Masuk untuk Mencari Katalog"
          description="Endpoint pencarian transportasi, hotel, dan tempat wisata memerlukan sesi akun demo aktif."
        />
      </div>
    );
  }

  const nextId = (prefix: string) => {
    const num = seqRef.current;
    seqRef.current += 1;
    return `m-${prefix}-${num}`;
  };

  const addTransport = async (t: Transport) => {
    setSubmitError(null);
    if (replaceForPlanId) {
      if (submitting) return;
      setSubmitting(true);
      try {
        await createPlanRepairs(replaceForPlanId, { transportId: t.id });
        router.push(`/trips/${replaceForPlanId}/repair`);
      } catch (err: unknown) {
        setSubmitError(isApiClientError(err) ? err.message : "Gagal menyiapkan pengganti manual.");
        setSubmitting(false);
      }
      return;
    }

    const preview: PlanItem = {
      id: nextId("trn"),
      type: "TRANSPORT",
      refId: t.id,
      title: `${t.code} ${t.operator} (${t.class})`,
      startAt: t.departAt,
      endAt: t.arriveAt,
      quantity: peopleCount,
      price: t.totalPrice,
      status: "ACTIVE",
      statusReason: null,
      dependsOnItemId: null,
      bookingCode: null,
    };
    setBasket((prev) => [...prev, { preview, input: { type: "TRANSPORT", refId: t.id } }]);
  };

  const addRoom = (r: Room) => {
    setSubmitError(null);
    const preview: PlanItem = {
      id: nextId("htl"),
      type: "HOTEL",
      refId: r.roomId,
      title: `${r.hotel} · ${r.room}`,
      startAt: `${startDate}T${r.checkInTime}:00+07:00`,
      endAt: `${endDate}T${r.checkOutTime}:00+07:00`,
      quantity: r.roomsNeeded,
      price: r.totalPrice,
      status: "ACTIVE",
      statusReason: null,
      dependsOnItemId: null,
      bookingCode: null,
    };
    setBasket((prev) => [
      ...prev.filter((e) => e.preview.type !== "HOTEL"),
      { preview, input: { type: "HOTEL", refId: r.roomId, checkIn: startDate, checkOut: endDate } },
    ]);
  };

  const addAttraction = (a: Attraction) => {
    setSubmitError(null);
    const visitDate = endDate > startDate ? nextDateIso(startDate) : startDate;
    const preview: PlanItem = {
      id: nextId("atr"),
      type: "ATTRACTION",
      refId: a.id,
      title: `${a.name} · Tiket Keluarga`,
      startAt: `${visitDate}T${a.openTime}:00+07:00`,
      endAt: `${visitDate}T${a.closeTime}:00+07:00`,
      quantity: peopleCount,
      price: a.totalPrice,
      status: "ACTIVE",
      statusReason: null,
      dependsOnItemId: null,
      bookingCode: null,
    };
    setBasket((prev) => [...prev, { preview, input: { type: "ATTRACTION", refId: a.id, date: visitDate } }]);
  };

  const basketTotal = basket.reduce((sum, e) => sum + e.preview.price, 0);
  const scheduleIssue = detectScheduleIssue(basket);

  const handleCheckoutManual = async () => {
    if (basket.length === 0 || scheduleIssue || submitting) return;
    setSubmitError(null);
    setSubmitting(true);
    try {
      const created = await createManualPlan({
        from: fromCity,
        to: toCity,
        startDate,
        endDate,
        adults: Math.min(2, peopleCount),
        childAges: peopleCount > 2 ? Array.from({ length: peopleCount - 2 }, () => 7) : [],
        budget: null,
        items: basket.map((e) => e.input),
      });
      await refreshPlans();
      router.push(`/trips/${created.id}/confirm?mode=pay`);
    } catch (err: unknown) {
      setSubmitError(isApiClientError(err) ? err.message : "Gagal membuat rencana dari pilihan sendiri.");
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-[var(--ink-1)]">
          {replaceForPlanId ? `Pilih Pengganti${replacingPlan ? ` · ${replacingPlan.title}` : ""}` : "Cari & Pesan"}
        </h1>
        <Button size="sm" variant="ghost" onClick={reload}>
          <RefreshIcon size={13} />
          Muat Ulang Katalog
        </Button>
      </div>

      {replaceForPlanId ? (
        <Alert tone="info" title="Pilih Pengganti Transportasi">
          Klik <strong>Pilih</strong> pada jadwal di bawah untuk mengirim pilihan ke backend dan meninjaunya di halaman
          Perbaikan.{" "}
          <Link
            href={`/trips/${replaceForPlanId}/repair`}
            className="font-semibold text-[var(--earth-bright)] hover:underline"
          >
            Kembali →
          </Link>
        </Alert>
      ) : null}

      {submitError ? <Alert tone="danger">{submitError}</Alert> : null}

      <Card elevated className="p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <SelectField id="s-from" label="Asal" value={fromCity} onChange={(e) => setFromCity(e.target.value)}>
            {cities.length > 0 ? (
              cities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))
            ) : (
              <option value={fromCity}>Memuat kota…</option>
            )}
          </SelectField>
          <SelectField id="s-to" label="Tujuan" value={toCity} onChange={(e) => setToCity(e.target.value)}>
            {cities.length > 0 ? (
              cities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))
            ) : (
              <option value={toCity}>Memuat kota…</option>
            )}
          </SelectField>
          <InputField
            id="s-start"
            label="Pergi"
            type="date"
            min="2027-01-01"
            max="2027-03-31"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <InputField
            id="s-end"
            label="Pulang"
            type="date"
            min={startDate}
            max="2027-03-31"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
          <InputField
            id="s-people"
            label="Orang (≥ 3 thn)"
            type="number"
            min={1}
            max={6}
            value={people}
            onChange={(e) => setPeople(e.target.value)}
          />
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-12 lg:items-start">
        <div className={`space-y-4 ${replaceForPlanId ? "lg:col-span-12" : "lg:col-span-8"}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Tabs
              ariaLabel="Kategori katalog"
              value={tab}
              onChange={setTab}
              options={[
                {
                  value: "TRANSPORT",
                  label: "Transportasi",
                  count: transports.items.length,
                  icon: <TrainIcon size={14} />,
                },
                ...(!replaceForPlanId
                  ? [
                      {
                        value: "HOTEL" as const,
                        label: "Hotel",
                        count: hotels.items.length,
                        icon: <HotelIcon size={14} />,
                      },
                      {
                        value: "ATTRACTION" as const,
                        label: "Wisata",
                        count: attractions.items.length,
                        icon: <TicketIcon size={14} />,
                      },
                    ]
                  : []),
              ]}
            />

            {tab === "TRANSPORT" ? (
              <div className="flex flex-wrap gap-1.5">
                {(["ALL", "TRAIN", "BUS", "PLANE"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setModeFilter(m)}
                    className={`h-8 cursor-pointer rounded-lg border px-2.5 text-[12px] font-medium transition-colors ${
                      modeFilter === m
                        ? "border-[var(--hairline-earth)] bg-[var(--earth-wash)] text-[var(--earth-bright)]"
                        : "btn-secondary-depth text-[var(--ink-3)] hover:text-[var(--ink-1)]"
                    }`}
                  >
                    {m === "ALL" ? "Semua" : travelModeLabel(m)}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {tab === "TRANSPORT" ? (
            <div className="space-y-2.5">
              {transports.loading ? (
                <>
                  <Skeleton className="h-24 w-full rounded-2xl" />
                  <Skeleton className="h-24 w-full rounded-2xl" />
                </>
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
                    <Card
                      key={t.id}
                      className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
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
                            <span className="tabular font-mono text-[11px] text-[var(--safe-ink)]">
                              {t.seatsLeft} kursi
                            </span>
                          </div>
                          <p className="tabular font-mono text-[12px] text-[var(--ink-2)]">
                            {formatTimeWib(t.departAt)} → {formatTimeWib(t.arriveAt)} (
                            {formatDuration(t.departAt, t.arriveAt)})
                          </p>
                          <p className="text-[11px] text-[var(--ink-3)]">
                            {t.from} → {t.to}
                          </p>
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
                        <Button size="sm" disabled={submitting} onClick={() => void addTransport(t)}>
                          <PlusIcon size={13} />
                          {replaceForPlanId ? "Pilih" : "Tambah"}
                        </Button>
                      </div>
                    </Card>
                  );
                })
              )}
            </div>
          ) : null}

          {tab === "HOTEL" ? (
            <div className="space-y-2.5">
              {hotels.loading ? (
                <>
                  <Skeleton className="h-24 w-full rounded-2xl" />
                  <Skeleton className="h-24 w-full rounded-2xl" />
                </>
              ) : hotels.error ? (
                <Alert tone="danger">{hotels.error}</Alert>
              ) : hotels.items.length === 0 ? (
                <Card className="p-8 text-center text-[13px] text-[var(--ink-3)]">
                  Tidak ada kamar hotel tersedia untuk kota dan tanggal menginap ini.
                </Card>
              ) : (
                hotels.items.map((r) => (
                  <Card
                    key={r.roomId}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-[14px] font-semibold text-[var(--ink-1)]">{r.hotel}</h3>
                        <Badge tone="earth">{r.room}</Badge>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--warn-ink)]">
                          <StarIcon size={11} />
                          {r.stars}
                        </span>
                      </div>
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
                      <Button size="sm" onClick={() => addRoom(r)}>
                        <PlusIcon size={13} />
                        Pilih
                      </Button>
                    </div>
                  </Card>
                ))
              )}
            </div>
          ) : null}

          {tab === "ATTRACTION" ? (
            <div className="space-y-2.5">
              {attractions.loading ? (
                <>
                  <Skeleton className="h-24 w-full rounded-2xl" />
                  <Skeleton className="h-24 w-full rounded-2xl" />
                </>
              ) : attractions.error ? (
                <Alert tone="danger">{attractions.error}</Alert>
              ) : attractions.items.length === 0 ? (
                <Card className="p-8 text-center text-[13px] text-[var(--ink-3)]">
                  Tidak ada tempat wisata buka pada tanggal tersebut.
                </Card>
              ) : (
                attractions.items.map((a) => (
                  <Card
                    key={a.id}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-[14px] font-semibold text-[var(--ink-1)]">{a.name}</h3>
                        <span className="tabular font-mono text-[11px] text-[var(--ink-3)]">
                          {a.openTime}–{a.closeTime} WIB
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
                      <Button size="sm" onClick={() => addAttraction(a)}>
                        <PlusIcon size={13} />
                        Tambah
                      </Button>
                    </div>
                  </Card>
                ))
              )}
            </div>
          ) : null}
        </div>

        {!replaceForPlanId ? (
          <div className="lg:sticky lg:top-20 lg:col-span-4">
            <Card highlighted={basket.length > 0} elevated={basket.length === 0} className="space-y-4 p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-[14px] font-semibold text-[var(--ink-1)]">Pilihan Kamu</h2>
                <span className="tabular font-mono text-[11px] text-[var(--ink-3)]">{basket.length} item</span>
              </div>

              {basket.length === 0 ? (
                <p className="surface-inset rounded-xl p-4 text-[12px] text-[var(--ink-3)]">
                  Tambahkan transportasi, hotel, dan tiket wisata dari katalog.
                </p>
              ) : (
                <>
                  <div className="surface-inset divide-y divide-[var(--hairline)] rounded-xl">
                    {basket.map((entry) => (
                      <div
                        key={entry.preview.id}
                        className="flex items-center justify-between gap-2 px-3 py-2.5 text-[12px]"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium text-[var(--ink-1)]">{entry.preview.title}</p>
                          <p className="tabular font-mono text-[11px] text-[var(--earth-bright)]">
                            {formatRupiah(entry.preview.price)}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Hapus ${entry.preview.title}`}
                          onClick={() => setBasket((prev) => prev.filter((e) => e.preview.id !== entry.preview.id))}
                          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--ink-3)] hover:bg-[var(--crater)] hover:text-[var(--danger-ink)]"
                        >
                          <TrashIcon size={14} />
                        </button>
                      </div>
                    ))}
                  </div>

                  {scheduleIssue ? (
                    <div className="flex items-start gap-2 rounded-xl border border-[var(--warn-line)] bg-[var(--warn-wash)] px-3 py-2 text-[11px] text-[var(--warn-ink)]">
                      <AlertTriangleIcon size={14} className="mt-0.5 shrink-0" />
                      <span>{scheduleIssue}</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 rounded-xl border border-[var(--safe-line)] bg-[var(--safe-wash)] px-3 py-2 text-[11px] text-[var(--safe-ink)]">
                      <CheckCircleIcon size={14} className="shrink-0" />
                      <span>Jadwal cocok · Siap lanjut ke PIN</span>
                    </div>
                  )}
                </>
              )}

              <div className="flex items-baseline justify-between border-t border-[var(--hairline)] pt-3">
                <span className="text-[12px] text-[var(--ink-3)]">Total</span>
                <span className="tabular font-mono text-lg font-bold text-[var(--ink-1)]">
                  {formatRupiah(basketTotal)}
                </span>
              </div>

              <Button
                fullWidth
                size="lg"
                disabled={basket.length === 0 || Boolean(scheduleIssue) || submitting}
                onClick={() => void handleCheckoutManual()}
              >
                <LockIcon size={15} />
                {submitting ? "Menyimpan Rencana…" : "Lanjut ke PIN"}
                <ArrowRightIcon size={14} />
              </Button>
            </Card>
          </div>
        ) : null}
      </div>

      {/* Dok checkout mobile saat keranjang terisi */}
      {!replaceForPlanId && basket.length > 0 ? (
        <div className="fixed right-4 bottom-[76px] left-4 z-30 lg:hidden">
          <div className="surface-elevated flex items-center justify-between gap-3 rounded-2xl px-4 py-3 backdrop-blur-md">
            <div className="min-w-0 leading-tight">
              <p className="text-[11px] text-[var(--ink-3)]">{basket.length} item dipilih</p>
              <p className="tabular font-mono text-[15px] font-bold text-[var(--ink-1)]">{formatRupiah(basketTotal)}</p>
            </div>
            <Button
              size="sm"
              disabled={Boolean(scheduleIssue) || submitting}
              onClick={() => void handleCheckoutManual()}
            >
              <LockIcon size={13} />
              {submitting ? "Menyimpan…" : "Bayar PIN"}
              <ArrowRightIcon size={13} />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
