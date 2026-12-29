// Penyedia sesi autentikasi Better Auth serta profil, daftar kota, dan ringkasan rencana dari API backend nyata.
"use client";

import type { Me } from "@buywaee/contracts";
import { createContext, useCallback, useEffect, useState, type ReactNode } from "react";
import {
  getCities,
  getMe,
  getPlans,
  isApiClientError,
  isEndpointUnavailable,
  isUnauthorizedError,
  resetDemo as requestResetDemo,
  type City,
  type PlanSummary,
} from "./api-client";
import { readAuthSession, signInWithEmail, signOutSession, type AuthSessionUser } from "./auth-client";

export type ResourceStatus = "idle" | "loading" | "ready" | "unavailable" | "error";

export interface SessionContextValue {
  hydrated: boolean;
  loading: boolean;
  user: AuthSessionUser | null;
  profile: Me | null;
  profileError: string | null;
  cities: City[];
  citiesStatus: ResourceStatus;
  plans: PlanSummary[];
  plansStatus: ResourceStatus;
  plansError: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshAll: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  refreshPlans: () => Promise<void>;
  resetDemo: () => Promise<{ planId: string }>;
}

export const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<AuthSessionUser | null>(null);
  const [profile, setProfile] = useState<Me | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [cities, setCities] = useState<City[]>([]);
  const [citiesStatus, setCitiesStatus] = useState<ResourceStatus>("idle");
  const [plans, setPlans] = useState<PlanSummary[]>([]);
  const [plansStatus, setPlansStatus] = useState<ResourceStatus>("idle");
  const [plansError, setPlansError] = useState<string | null>(null);

  const clearAuthenticatedData = useCallback(() => {
    setUser(null);
    setProfile(null);
    setProfileError(null);
    setCities([]);
    setCitiesStatus("idle");
    setPlans([]);
    setPlansStatus("idle");
    setPlansError(null);
  }, []);

  const loadProfile = useCallback(async () => {
    try {
      const me = await getMe();
      setProfile(me);
      setProfileError(null);
      return true;
    } catch (error) {
      if (isUnauthorizedError(error)) {
        clearAuthenticatedData();
        return false;
      }
      setProfileError(isApiClientError(error) ? error.message : "Gagal memuat profil dan saldo.");
      return false;
    }
  }, [clearAuthenticatedData]);

  const loadCities = useCallback(async () => {
    setCitiesStatus("loading");
    try {
      const list = await getCities();
      setCities(list);
      setCitiesStatus("ready");
    } catch (error) {
      setCities([]);
      setCitiesStatus(isEndpointUnavailable(error) ? "unavailable" : "error");
    }
  }, []);

  const loadPlans = useCallback(async () => {
    setPlansStatus("loading");
    try {
      const list = await getPlans();
      setPlans(list);
      setPlansStatus("ready");
      setPlansError(null);
    } catch (error) {
      setPlans([]);
      if (isEndpointUnavailable(error)) {
        setPlansStatus("unavailable");
        setPlansError("Endpoint daftar rencana (/api/plans) belum tersedia di backend saat ini.");
      } else if (isUnauthorizedError(error)) {
        clearAuthenticatedData();
      } else {
        setPlansStatus("error");
        setPlansError(isApiClientError(error) ? error.message : "Gagal memuat daftar rencana.");
      }
    }
  }, [clearAuthenticatedData]);

  const loadAuthenticatedResources = useCallback(async () => {
    await Promise.all([loadProfile(), loadCities(), loadPlans()]);
  }, [loadProfile, loadCities, loadPlans]);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    try {
      const sessionUser = await readAuthSession();
      if (!sessionUser) {
        clearAuthenticatedData();
        return;
      }
      setUser(sessionUser);
      await loadAuthenticatedResources();
    } catch {
      clearAuthenticatedData();
    } finally {
      setHydrated(true);
      setLoading(false);
    }
  }, [clearAuthenticatedData, loadAuthenticatedResources]);

  useEffect(() => {
    let active = true;
    void readAuthSession()
      .then(async (sessionUser) => {
        if (!active) return;
        if (!sessionUser) {
          clearAuthenticatedData();
          return;
        }
        setUser(sessionUser);
        await loadAuthenticatedResources();
      })
      .catch(() => {
        if (active) clearAuthenticatedData();
      })
      .finally(() => {
        if (active) {
          setHydrated(true);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [clearAuthenticatedData, loadAuthenticatedResources]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const loggedIn = await signInWithEmail(email, password);
      setUser(loggedIn);
      setHydrated(true);
      await loadAuthenticatedResources();
    },
    [loadAuthenticatedResources],
  );

  const signOut = useCallback(async () => {
    try {
      await signOutSession();
    } finally {
      clearAuthenticatedData();
    }
  }, [clearAuthenticatedData]);

  const resetDemo = useCallback(async () => {
    const ref = await requestResetDemo();
    await Promise.all([loadProfile(), loadPlans()]);
    return ref;
  }, [loadProfile, loadPlans]);

  return (
    <SessionContext.Provider
      value={{
        hydrated,
        loading,
        user,
        profile,
        profileError,
        cities,
        citiesStatus,
        plans,
        plansStatus,
        plansError,
        signIn,
        signOut,
        refreshAll,
        refreshProfile: async () => {
          await loadProfile();
        },
        refreshPlans: loadPlans,
        resetDemo,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}
