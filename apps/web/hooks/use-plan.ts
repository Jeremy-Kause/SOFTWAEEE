// Hook isi satu rencana dari GET /api/plans/:planId. Rencana lama tetap tampil selama versi barunya dimuat.
"use client";

import type { Plan } from "@buywaee/contracts";
import { useCallback, useEffect, useState } from "react";
import { getPlan, isApiClientError } from "@/lib/api-client";

export interface UsePlanResult {
  plan: Plan | null;
  error: string | null;
  reload: () => void;
  setPlan: (plan: Plan) => void;
}

export function usePlan(planId: string | null): UsePlanResult {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<{ planId: string; plan: Plan | null; error: string | null } | null>(null);

  useEffect(() => {
    if (!planId) return;
    const controller = new AbortController();
    getPlan(planId, controller.signal)
      .then((plan) => setState({ planId, plan, error: null }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const isMissing = isApiClientError(error) && error.code === "NOT_FOUND";
        const message = isMissing
          ? "Rencana ini tidak ada, atau milik akun lain."
          : isApiClientError(error)
            ? error.message
            : "Rencana belum bisa dimuat.";
        setState({ planId, plan: null, error: message });
      });
    return () => controller.abort();
  }, [planId, attempt]);

  const current = state?.planId === planId ? state : null;
  return {
    plan: current?.plan ?? null,
    error: current?.error ?? null,
    reload: useCallback(() => setAttempt((count) => count + 1), []),
    setPlan: useCallback((plan: Plan) => setState({ planId: plan.id, plan, error: null }), []),
  };
}
