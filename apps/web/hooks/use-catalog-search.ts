// Hook pencarian katalog transportasi (pergi/pulang), hotel, dan tempat wisata langsung ke API backend nyata.
"use client";

import type { Attraction, Room, Transport } from "@buywaee/contracts";
import { useCallback, useEffect, useState } from "react";
import { getAttractions, getHotels, getTransports, isApiClientError } from "@/lib/api-client";
import { resolveTransportLegQuery } from "@/lib/search-helpers";

export interface CatalogSearchParams {
  enabled: boolean;
  from: string;
  to: string;
  startDate: string;
  endDate: string;
  visitDate?: string;
  people: number;
  mode?: "TRAIN" | "BUS" | "PLANE";
  direction?: "OUTBOUND" | "RETURN";
  includeHotelsAndAttractions?: boolean;
}

export interface ResourceSlice<T> {
  items: T[];
  loading: boolean;
  error: string | null;
}

export interface UseCatalogSearchResult {
  transports: ResourceSlice<Transport>;
  hotels: ResourceSlice<Room>;
  attractions: ResourceSlice<Attraction>;
  reload: () => void;
}

interface KeyedResult<T> {
  key: string | null;
  items: T[];
  error: string | null;
}

export function useCatalogSearch(params: CatalogSearchParams): UseCatalogSearchResult {
  const {
    enabled,
    from,
    to,
    startDate,
    endDate,
    visitDate,
    people,
    mode,
    direction = "OUTBOUND",
    includeHotelsAndAttractions = true,
  } = params;
  const [nonce, setNonce] = useState(0);

  const [transportRes, setTransportRes] = useState<KeyedResult<Transport>>({ key: null, items: [], error: null });
  const [hotelRes, setHotelRes] = useState<KeyedResult<Room>>({ key: null, items: [], error: null });
  const [attractionRes, setAttractionRes] = useState<KeyedResult<Attraction>>({ key: null, items: [], error: null });

  const reload = useCallback(() => setNonce((n) => n + 1), []);

  const leg = resolveTransportLegQuery(direction, from, to, startDate, endDate);
  const sameCityError = enabled && from && to && from === to ? "Pilih kota asal dan tujuan yang berbeda." : null;
  const transportKey =
    enabled && leg.from && leg.to && leg.from !== leg.to && leg.date && people >= 1
      ? `${leg.from}|${leg.to}|${leg.date}|${people}|${mode ?? ""}|${nonce}`
      : null;

  const hotelDateError =
    enabled && includeHotelsAndAttractions && startDate && endDate && endDate <= startDate
      ? "Tanggal pulang harus setelah tanggal pergi untuk mencari hotel."
      : null;
  const hotelKey =
    enabled && includeHotelsAndAttractions && to && startDate && endDate && endDate > startDate && people >= 1
      ? `${to}|${startDate}|${endDate}|${people}|${nonce}`
      : null;

  const effectiveVisitDate = visitDate || startDate;
  const attractionKey =
    enabled && includeHotelsAndAttractions && to && effectiveVisitDate && people >= 1
      ? `${to}|${effectiveVisitDate}|${people}|${nonce}`
      : null;

  useEffect(() => {
    if (!transportKey) return;
    const controller = new AbortController();

    void getTransports({ from: leg.from, to: leg.to, date: leg.date, people, mode }, controller.signal)
      .then((items) => {
        if (controller.signal.aborted) return;
        setTransportRes({ key: transportKey, items, error: null });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setTransportRes({
          key: transportKey,
          items: [],
          error: isApiClientError(err) ? err.message : "Gagal memuat jadwal transportasi.",
        });
      });

    return () => controller.abort();
  }, [transportKey, leg.from, leg.to, leg.date, people, mode]);

  useEffect(() => {
    if (!hotelKey) return;
    const controller = new AbortController();

    void getHotels({ city: to, checkIn: startDate, checkOut: endDate, people }, controller.signal)
      .then((items) => {
        if (controller.signal.aborted) return;
        setHotelRes({ key: hotelKey, items, error: null });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setHotelRes({
          key: hotelKey,
          items: [],
          error: isApiClientError(err) ? err.message : "Gagal memuat daftar hotel.",
        });
      });

    return () => controller.abort();
  }, [hotelKey, to, startDate, endDate, people]);

  useEffect(() => {
    if (!attractionKey) return;
    const controller = new AbortController();

    void getAttractions({ city: to, date: effectiveVisitDate, people }, controller.signal)
      .then((items) => {
        if (controller.signal.aborted) return;
        setAttractionRes({ key: attractionKey, items, error: null });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setAttractionRes({
          key: attractionKey,
          items: [],
          error: isApiClientError(err) ? err.message : "Gagal memuat daftar tempat wisata.",
        });
      });

    return () => controller.abort();
  }, [attractionKey, to, effectiveVisitDate, people]);

  return {
    transports: {
      items: transportKey && transportRes.key === transportKey ? transportRes.items : [],
      loading: transportKey !== null && transportRes.key !== transportKey,
      error: sameCityError ?? (transportKey && transportRes.key === transportKey ? transportRes.error : null),
    },
    hotels: {
      items: hotelKey && hotelRes.key === hotelKey ? hotelRes.items : [],
      loading: hotelKey !== null && hotelRes.key !== hotelKey,
      error: hotelDateError ?? (hotelKey && hotelRes.key === hotelKey ? hotelRes.error : null),
    },
    attractions: {
      items: attractionKey && attractionRes.key === attractionKey ? attractionRes.items : [],
      loading: attractionKey !== null && attractionRes.key !== attractionKey,
      error: attractionKey && attractionRes.key === attractionKey ? attractionRes.error : null,
    },
    reload,
  };
}
