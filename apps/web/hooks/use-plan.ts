// Hook pengambilan detail satu rencana perjalanan dari GET /api/plans/:planId.
"use client";

import type { Plan } from "@buywaee/contracts";
import { useCallback, useEffect, useState } from "react";
import { getPlan, isApiClientError, isEndpointUnavailable } from "@/lib/api-client";

export interface UsePlanResult {
  plan: Plan | null;
  loading: boolean;
  error: string | null;
  unavailable: boolean;
  notFound: boolean;
  reload: () => Promise<void>;
  setPlan: (next: Plan | null) => void;
}

interface FetchState {
  key: string | null;
  plan: Plan | null;
  error: string | null;
  unavailable: boolean;
  notFound: boolean;
}

const EMPTY_STATE: FetchState = {
  key: null,
  plan: null,
  error: null,
  unavailable: false,
  notFound: false,
};

export function usePlan(planId: string | null | undefined, enabled = true): UsePlanResult {
  const [reloadNonce, setReloadNonce] = useState(0);
  const [state, setState] = useState<FetchState>(EMPTY_STATE);

  const requestKey = enabled && planId ? `${planId}:${reloadNonce}` : null;

  const reload = useCallback(async () => {
    setReloadNonce((n) => n + 1);
  }, []);

  const setPlan = useCallback(
    (next: Plan | null) => {
      setState({
        key: next ? `${next.id}:${reloadNonce}` : requestKey,
        plan: next,
        error: null,
        unavailable: false,
        notFound: false,
      });
    },
    [reloadNonce, requestKey],
  );

  useEffect(() => {
    if (!requestKey || !planId) return;

    const controller = new AbortController();
    void getPlan(planId, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setState({ key: requestKey, plan: data, error: null, unavailable: false, notFound: false });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        if (isEndpointUnavailable(err)) {
          setState({
            key: requestKey,
            plan: null,
            error: "Endpoint detail rencana (/api/plans/:planId) belum tersedia di server saat ini.",
            unavailable: true,
            notFound: false,
          });
        } else if (isApiClientError(err) && err.code === "NOT_FOUND") {
          setState({
            key: requestKey,
            plan: null,
            error: "Rencana tidak ditemukan atau bukan milik akun yang sedang aktif.",
            unavailable: false,
            notFound: true,
          });
        } else {
          setState({
            key: requestKey,
            plan: null,
            error: isApiClientError(err) ? err.message : "Gagal memuat detail rencana.",
            unavailable: false,
            notFound: false,
          });
        }
      });

    return () => controller.abort();
  }, [planId, requestKey]);

  const isMatched = requestKey !== null && state.key === requestKey;

  return {
    plan: isMatched ? state.plan : null,
    loading: requestKey !== null && !isMatched,
    error: isMatched ? state.error : null,
    unavailable: isMatched ? state.unavailable : false,
    notFound: isMatched ? state.notFound : false,
    reload,
    setPlan,
  };
}
