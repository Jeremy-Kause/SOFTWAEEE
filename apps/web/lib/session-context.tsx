// Sesi login beserta profil, daftar kota, dan ringkasan rencana yang dipakai semua halaman.
"use client";

import type { Me } from "@buywaee/contracts";
import { createContext, useCallback, useEffect, useState, type ReactNode } from "react";
import {
  getCities,
  getMe,
  getPlans,
  isApiClientError,
  isUnauthorizedError,
  resetDemo as requestResetDemo,
  type City,
  type PlanSummary,
} from "./api-client";
import { readAuthSession, signInWithEmail, signOutSession, type AuthSessionUser } from "./auth-client";
import { clearDraft } from "./draft-storage";

export type ResourceStatus = "idle" | "loading" | "ready" | "error";

export interface SessionContextValue {
  loading: boolean;
  user: AuthSessionUser | null;
  profile: Me | null;
  profileError: string | null;
  cities: City[];
  plans: PlanSummary[];
  plansStatus: ResourceStatus;
  plansError: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  refreshPlans: () => Promise<void>;
  resetDemo: () => Promise<{ planId: string }>;
}

export const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<AuthSessionUser | null>(null);
  const [profile, setProfile] = useState<Me | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [cities, setCities] = useState<City[]>([]);
  const [plans, setPlans] = useState<PlanSummary[]>([]);
  const [plansStatus, setPlansStatus] = useState<ResourceStatus>("idle");
  const [plansError, setPlansError] = useState<string | null>(null);

  const clearAuthenticatedData = useCallback(() => {
    setUser(null);
    setProfile(null);
    setProfileError(null);
    setCities([]);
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
    // Kota hanya untuk titik di peta. Tanpa peta, halaman lain tetap bisa dipakai.
    setCities(await getCities().catch(() => []));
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
      if (isUnauthorizedError(error)) {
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
      await loadAuthenticatedResources();
    },
    [loadAuthenticatedResources],
  );

  const signOut = useCallback(async () => {
    await signOutSession();
    clearDraft();
    // Dimuat ulang penuh, supaya tidak ada data akun ini yang tertinggal di halaman
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/");
  }, []);

  const resetDemo = useCallback(async () => {
    const ref = await requestResetDemo();
    await Promise.all([loadProfile(), loadPlans()]);
    return ref;
  }, [loadProfile, loadPlans]);

  return (
    <SessionContext.Provider
      value={{
        loading,
        user,
        profile,
        profileError,
        cities,
        plans,
        plansStatus,
        plansError,
        signIn,
        signOut,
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
