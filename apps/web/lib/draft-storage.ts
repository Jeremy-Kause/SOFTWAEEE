// Simpan draf pilihan sendiri di browser, supaya tidak hilang saat halaman dimuat ulang atau pengguna kembali.
import { defaultOrigin } from "@/lib/catalog-kinds";
import { isCity } from "@/lib/stations";
import type { TripDraft } from "@/lib/trip-draft";

const KEY = "tw-draft";

// Perjalanan contoh yang sama dengan skenario demo (SPEC.md bagian 2)
const SAMPLE: TripDraft = {
  from: "jakarta",
  to: "yogyakarta",
  roundTrip: true,
  startDate: "2027-02-05",
  endDate: "2027-02-07",
  adults: 2,
  childAges: [8, 5],
  picks: [],
};

function readStored(): TripDraft {
  try {
    const stored = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Partial<TripDraft> | null;
    return stored && Array.isArray(stored.picks) ? { ...SAMPLE, ...stored } : SAMPLE;
  } catch {
    return SAMPLE;
  }
}

// to: kota tujuan dari tautan, mis. /search?to=bandung
export function readDraft(to: string | null): TripDraft {
  const draft = readStored();
  if (!isCity(to) || to === draft.to) return draft;
  return { ...draft, to, from: draft.from === to ? defaultOrigin(to) : draft.from, picks: [] };
}

export function saveDraft(draft: TripDraft): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(draft));
  } catch {
    // Penyimpanan ditolak browser: draf tetap ada selama halamannya terbuka
  }
}

export function clearDraft(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Tidak ada yang perlu dihapus
  }
}
