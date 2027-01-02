// Hook akses draf pilihan sendiri di halaman katalog.
"use client";

import { useContext } from "react";
import { TripDraftContext, type TripDraftValue } from "@/lib/trip-draft-context";

export function useTripDraft(): TripDraftValue {
  const value = useContext(TripDraftContext);
  if (!value) throw new Error("useTripDraft harus dipakai di dalam TripDraftProvider");
  return value;
}
