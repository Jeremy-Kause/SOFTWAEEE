// Hook akses sesi autentikasi, profil saldo, daftar kota, dan ringkasan rencana dari API nyata.
"use client";

import { useContext } from "react";
import { SessionContext, type SessionContextValue } from "@/lib/session-context";

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    throw new Error("useSession harus dipakai di dalam SessionProvider");
  }
  return ctx;
}
