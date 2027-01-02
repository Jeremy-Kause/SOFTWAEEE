// Draf pilihan sendiri yang dipakai bersama kelima halaman katalog: rute, tanggal, orang, dan pesanan yang dipilih.
"use client";

import { useSearchParams } from "next/navigation";
import { createContext, useRef, useState, type ReactNode } from "react";
import { getAttractions, getHotels, getTransports } from "@/lib/api-client";
import { clearDraft, readDraft, saveDraft } from "@/lib/draft-storage";
import { refitDraft } from "@/lib/refit-draft";
import { cityName } from "@/lib/stations";
import { stalePicks, withPick, withoutPick, type TripDraft, type TripPick } from "@/lib/trip-draft";

const CATALOG = { getTransports, getHotels, getAttractions };

export interface DraftNotice {
  text: string;
  undo?: TripDraft; // draf sebelum pilihannya dilepas
}

export interface TripDraftValue {
  draft: TripDraft;
  adjusting: boolean; // pilihan sedang dicari lagi untuk tanggal atau jumlah orang yang baru
  notice: DraftNotice | null;
  change: (next: TripDraft) => void;
  changeRoute: (from: string, to: string) => void;
  pick: (pick: TripPick) => void;
  unpick: (pick: TripPick) => void;
  reset: () => void;
}

export const TripDraftContext = createContext<TripDraftValue | null>(null);

export function TripDraftProvider({ children }: { children: ReactNode }) {
  const searchParams = useSearchParams();
  const [draft, setDraft] = useState(() => readDraft(searchParams.get("to")));
  const [adjusting, setAdjusting] = useState(false);
  const [notice, setNotice] = useState<DraftNotice | null>(null);
  const latestChange = useRef(0);

  const commit = (next: TripDraft) => {
    setDraft(next);
    saveDraft(next);
  };

  const change = (next: TripDraft) => {
    latestChange.current += 1;
    const turn = latestChange.current;
    commit(next);
    setNotice(null);
    setAdjusting(stalePicks(next).length > 0);
    if (!stalePicks(next).length) return;

    void refitDraft(next, CATALOG)
      .then(({ draft: fitted, lost }) => {
        if (turn !== latestChange.current) return;
        commit(fitted);
        if (lost.length) setNotice({ text: `${lost.join(" dan ")} tidak tersedia lagi, jadi dilepas dari rencana.` });
      })
      .catch(() => {
        if (turn === latestChange.current) setNotice({ text: "Pilihan Anda belum bisa disesuaikan. Coba ubah lagi." });
      })
      .finally(() => {
        if (turn === latestChange.current) setAdjusting(false);
      });
  };

  const changeRoute = (from: string, to: string) => {
    change({ ...draft, from, to, picks: [] });
    if (draft.picks.length) {
      setNotice({ text: `Pilihan untuk ${cityName(draft.to)} dilepas karena rutenya berubah.`, undo: draft });
    }
  };

  return (
    <TripDraftContext.Provider
      value={{
        draft,
        adjusting,
        notice,
        change,
        changeRoute,
        pick: (pick) => change(withPick(draft, pick)),
        unpick: (pick) => change(withoutPick(draft, pick)),
        reset: () => {
          clearDraft();
          setDraft(readDraft(null));
          setNotice(null);
        },
      }}
    >
      {children}
    </TripDraftContext.Provider>
  );
}
