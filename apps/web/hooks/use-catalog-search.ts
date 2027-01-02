// Hook pencarian katalog: transportasi, hotel, dan tempat wisata, beserta status muat dan galatnya.
"use client";

import type { Attraction, Room, Transport } from "@buywaee/contracts";
import { useCallback, useEffect, useState } from "react";
import { getAttractions, getHotels, getTransports, isApiClientError } from "@/lib/api-client";

export interface CatalogState<Item> {
  items: Item[];
  loading: boolean;
  error: string | null;
  reload: () => void;
}

type Fetcher<Query, Item> = (query: Query, signal: AbortSignal) => Promise<Item[]>;

// query null berarti belum ada yang dicari. fetcher harus fungsi tetap, bukan dibuat ulang tiap render.
function useCatalog<Query, Item>(fetcher: Fetcher<Query, Item>, query: Query | null): CatalogState<Item> {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ key: string; items: Item[]; error: string | null } | null>(null);
  const search = query === null ? null : JSON.stringify(query);
  const key = `${attempt}|${search}`;

  useEffect(() => {
    if (search === null) return;
    const controller = new AbortController();
    fetcher(JSON.parse(search) as Query, controller.signal)
      .then((items) => setResult({ key, items, error: null }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setResult({ key, items: [], error: isApiClientError(error) ? error.message : "Katalog gagal dimuat." });
      });
    return () => controller.abort();
  }, [fetcher, key, search]);

  const current = result?.key === key ? result : null;
  return {
    items: current?.items ?? [],
    loading: search !== null && !current,
    error: current?.error ?? null,
    reload: useCallback(() => setAttempt((count) => count + 1), []),
  };
}

type TransportQuery = Parameters<typeof getTransports>[0];

// Yang sudah berangkat tidak ditawarkan
const getUpcomingTransports: Fetcher<TransportQuery, Transport> = async (query, signal) =>
  (await getTransports(query, signal)).filter(({ departAt }) => Date.parse(departAt) > Date.now());

export const useTransports = (query: TransportQuery | null) => useCatalog(getUpcomingTransports, query);

export const useRooms = (query: Parameters<typeof getHotels>[0] | null) =>
  useCatalog<Parameters<typeof getHotels>[0], Room>(getHotels, query);

export const useAttractions = (query: Parameters<typeof getAttractions>[0] | null) =>
  useCatalog<Parameters<typeof getAttractions>[0], Attraction>(getAttractions, query);
