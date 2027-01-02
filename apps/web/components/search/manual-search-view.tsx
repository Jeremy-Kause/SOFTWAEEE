// Halaman Cari & Pesan terhubung langsung ke katalog backend (pergi/pulang, hotel, wisata) dengan usia anak nyata.
"use client";

import type { Attraction, PlanItem, Room, Transport } from "@buywaee/contracts";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { AuthRequiredCard } from "@/components/auth/auth-required-card";
import { CatalogResults } from "@/components/search/catalog-results";
import { CitySelect } from "@/components/search/city-select";
import { SearchBasketPanel } from "@/components/search/search-basket-panel";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { HotelIcon, RefreshIcon, TicketIcon, TrainIcon } from "@/components/ui/icons";
import { InputField } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs } from "@/components/ui/tabs";
import { useCatalogSearch } from "@/hooks/use-catalog-search";
import { usePlan } from "@/hooks/use-plan";
import { useSession } from "@/hooks/use-session";
import { createManualPlan, createPlanRepairs, isApiClientError } from "@/lib/api-client";
import { countBillablePeople, travelModeLabel } from "@/lib/format";
import {
  clampEndDate,
  defaultVisitDate,
  detectManualScheduleIssue,
  parseChildAges,
  type SearchBasketEntry,
} from "@/lib/search-helpers";

type SearchTab = "TRANSPORT" | "HOTEL" | "ATTRACTION";

export function ManualSearchView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const replaceForPlanId = searchParams.get("replaceFor");
  const initialTo = searchParams.get("to") ?? "yogyakarta";

  const { loading: sessionLoading, user, cities, refreshPlans } = useSession();
  const { plan: replacingPlan } = usePlan(replaceForPlanId, Boolean(user && replaceForPlanId));

  const [tab, setTab] = useState<SearchTab>("TRANSPORT");
  const [direction, setDirection] = useState<"OUTBOUND" | "RETURN">("OUTBOUND");
  const [fromCity, setFromCity] = useState(initialTo === "jakarta" ? "yogyakarta" : "jakarta");
  const [toCity, setToCity] = useState(initialTo);
  const [startDate, setStartDate] = useState("2027-02-05");
  const [endDate, setEndDate] = useState("2027-02-07");
  const [visitDate, setVisitDate] = useState("2027-02-06");
  const [adults, setAdults] = useState("2");
  const [childAgesText, setChildAgesText] = useState("8, 5");
  const [modeFilter, setModeFilter] = useState<"ALL" | "TRAIN" | "BUS" | "PLANE">("ALL");
  const [basket, setBasket] = useState<SearchBasketEntry[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const seqRef = useRef(1);

  const adultsCount = Math.max(1, Math.min(6, Number(adults) || 2));
  const childAges = parseChildAges(childAgesText);
  const peopleCount = Math.max(1, Math.min(6, countBillablePeople(adultsCount, childAges)));
  const activeDirection = replaceForPlanId ? "OUTBOUND" : direction;
  const destination = cities.find((c) => c.id === toCity);
  const cityName = (id: string) => cities.find((c) => c.id === id)?.name ?? id;
  // Hotel dan wisata berada di kota tujuan, jadi jamnya memakai zona kota itu
  const atDestination = (date: string, clock: string) => `${date}T${clock}:00+0${destination?.utcOffset ?? 7}:00`;

  const { transports, hotels, attractions, reload } = useCatalogSearch({
    enabled: Boolean(user),
    from: fromCity,
    to: toCity,
    startDate,
    endDate,
    visitDate,
    people: peopleCount,
    mode: modeFilter === "ALL" ? undefined : modeFilter,
    direction: activeDirection,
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

  const handleStartDateChange = (nextStart: string) => {
    setStartDate(nextStart);
    const clampedEnd = clampEndDate(nextStart, endDate);
    setEndDate(clampedEnd);
    setVisitDate(defaultVisitDate(nextStart, clampedEnd));
    setBasket([]);
  };

  const handleEndDateChange = (nextEnd: string) => {
    const clampedEnd = clampEndDate(startDate, nextEnd);
    setEndDate(clampedEnd);
    if (visitDate > clampedEnd) setVisitDate(clampedEnd);
    setBasket([]);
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
      mode: t.mode,
      fromCity: cityName(activeDirection === "RETURN" ? toCity : fromCity),
      city: cityName(activeDirection === "RETURN" ? fromCity : toCity),
      startAt: t.departAt,
      endAt: t.arriveAt,
      quantity: peopleCount,
      price: t.totalPrice,
      status: "ACTIVE",
      statusReason: null,
      dependsOnItemId: null,
      bookingCode: null,
    };
    setBasket((prev) => [
      ...prev.filter((e) => !(e.preview.type === "TRANSPORT" && e.leg === activeDirection)),
      { preview, input: { type: "TRANSPORT", refId: t.id }, leg: activeDirection },
    ]);
  };

  const addRoom = (r: Room) => {
    setSubmitError(null);
    const preview: PlanItem = {
      id: nextId("htl"),
      type: "HOTEL",
      refId: r.roomId,
      title: `${r.hotel} · ${r.room}`,
      mode: null,
      fromCity: null,
      city: cityName(toCity),
      startAt: atDestination(startDate, r.checkInTime),
      endAt: atDestination(endDate, r.checkOutTime),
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
    const chosenDate = visitDate || defaultVisitDate(startDate, endDate);
    const preview: PlanItem = {
      id: nextId("atr"),
      type: "ATTRACTION",
      refId: a.id,
      title: `${a.name} · Tiket Keluarga`,
      mode: null,
      fromCity: null,
      city: cityName(toCity),
      startAt: atDestination(chosenDate, a.openTime),
      endAt: atDestination(chosenDate, a.closeTime),
      quantity: peopleCount,
      price: a.totalPrice,
      status: "ACTIVE",
      statusReason: null,
      dependsOnItemId: null,
      bookingCode: null,
    };
    setBasket((prev) => [...prev, { preview, input: { type: "ATTRACTION", refId: a.id, date: chosenDate } }]);
  };

  // Pilihan di keranjang hanya berlaku untuk rute lama
  const changeCity = (setCity: (id: string) => void) => (id: string) => {
    setCity(id);
    setBasket([]);
  };

  const basketTotal = basket.reduce((sum, e) => sum + e.preview.price, 0);
  const scheduleIssue = detectManualScheduleIssue(basket);

  const handleCheckoutManual = async () => {
    if (basket.length === 0 || scheduleIssue || submitting) return;
    setSubmitError(null);
    if (adultsCount + childAges.length > 6) {
      setSubmitError("Jumlah seluruh penumpang maksimal 6 orang (dewasa + anak).");
      return;
    }
    setSubmitting(true);
    try {
      const created = await createManualPlan({
        from: fromCity,
        to: toCity,
        startDate,
        endDate,
        adults: adultsCount,
        childAges,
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
        <div>
          <h1 className="text-2xl font-bold text-[var(--ink-1)]">
            {replaceForPlanId ? `Pilih Pengganti${replacingPlan ? ` · ${replacingPlan.title}` : ""}` : "Cari & Pesan"}
          </h1>
          <p className="tabular mt-0.5 text-[12px] text-[var(--ink-3)]">
            {peopleCount} kursi berbayar (usia ≥ 3 tahun) · {adultsCount} dewasa
            {childAges.length > 0 ? `, anak ${childAges.join(" & ")} thn` : ""}
          </p>
        </div>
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
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <CitySelect id="s-from" label="Asal" value={fromCity} exclude={toCity} onChange={changeCity(setFromCity)} />
          <CitySelect id="s-to" label="Tujuan" value={toCity} exclude={fromCity} onChange={changeCity(setToCity)} />
          <InputField
            id="s-start"
            label="Pergi"
            type="date"
            min="2027-01-01"
            max="2027-03-31"
            value={startDate}
            onChange={(e) => handleStartDateChange(e.target.value)}
          />
          <InputField
            id="s-end"
            label="Pulang"
            type="date"
            min={startDate}
            max="2027-03-31"
            value={endDate}
            onChange={(e) => handleEndDateChange(e.target.value)}
          />
          <InputField
            id="s-adults"
            label="Dewasa"
            type="number"
            min={1}
            max={6}
            value={adults}
            onChange={(e) => setAdults(e.target.value)}
          />
          <InputField
            id="s-kids"
            label="Usia Anak"
            placeholder="8, 5"
            value={childAgesText}
            onChange={(e) => setChildAgesText(e.target.value)}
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
              <div className="flex flex-wrap items-center gap-2">
                {!replaceForPlanId ? (
                  <div className="surface-inset inline-flex gap-1 rounded-lg p-0.5" role="group" aria-label="Arah perjalanan">
                    {(["OUTBOUND", "RETURN"] as const).map((dir) => (
                      <button
                        key={dir}
                        type="button"
                        aria-pressed={activeDirection === dir}
                        onClick={() => setDirection(dir)}
                        className={`h-7 cursor-pointer rounded-md px-2.5 text-[11px] font-medium transition-colors ${
                          activeDirection === dir
                            ? "btn-secondary-depth text-[var(--ink-1)]"
                            : "text-[var(--ink-3)] hover:text-[var(--ink-1)]"
                        }`}
                      >
                        {dir === "OUTBOUND" ? "Pergi" : "Pulang"}
                      </button>
                    ))}
                  </div>
                ) : null}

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
              </div>
            ) : tab === "ATTRACTION" ? (
              <div className="w-44">
                <InputField
                  id="s-visit-date"
                  label="Tanggal Kunjungan"
                  type="date"
                  min={startDate}
                  max={endDate}
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                />
              </div>
            ) : null}
          </div>

          <CatalogResults
            tab={tab}
            peopleCount={peopleCount}
            replacingMode={Boolean(replaceForPlanId)}
            submitting={submitting}
            transports={transports}
            hotels={hotels}
            attractions={attractions}
            onSelectTransport={(t) => void addTransport(t)}
            onSelectRoom={addRoom}
            onSelectAttraction={addAttraction}
          />
        </div>

        {!replaceForPlanId ? (
          <SearchBasketPanel
            basket={basket}
            total={basketTotal}
            scheduleIssue={scheduleIssue}
            submitting={submitting}
            onRemove={(id) => setBasket((prev) => prev.filter((e) => e.preview.id !== id))}
            onCheckout={() => void handleCheckoutManual()}
          />
        ) : null}
      </div>
    </div>
  );
}
