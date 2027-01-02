// Cari lagi pilihan yang sama di katalog setelah tanggal, jumlah orang, atau transportasi pada draf berubah.
import type { getAttractions, getHotels, getTransports } from "@/lib/api-client";
import { payingPeople, stalePicks, stayDates, type TripDraft, type TripPick } from "@/lib/trip-draft";

export interface Catalog {
  getTransports: typeof getTransports;
  getHotels: typeof getHotels;
  getAttractions: typeof getAttractions;
}

export const pickName = (pick: TripPick): string => {
  if (pick.kind === "HOTEL") return pick.item.hotel;
  return pick.kind === "ATTRACTION" ? pick.item.name : pick.item.code;
};

// null kalau tidak tersedia lagi
async function refitPick(pick: TripPick, draft: TripDraft, catalog: Catalog): Promise<TripPick | null> {
  const people = payingPeople(draft);
  if (pick.kind === "HOTEL") {
    const { checkIn, checkOut, nights } = stayDates(draft);
    if (nights < 1) return pick; // masalahnya ditampilkan draftIssues
    const rooms = await catalog.getHotels({ city: draft.to, checkIn, checkOut, people });
    const item = rooms.find(({ roomId }) => roomId === pick.item.roomId);
    return item ? { ...pick, item, checkIn, checkOut, people } : null;
  }
  if (pick.kind === "ATTRACTION") {
    const places = await catalog.getAttractions({ city: draft.to, date: pick.date, people });
    const item = places.find(({ id }) => id === pick.item.id);
    return item ? { ...pick, item, people } : null;
  }

  const { mode, code, from, to } = pick.item;
  const route =
    pick.kind === "OUTBOUND"
      ? { from: draft.from, to: draft.to, date: draft.startDate }
      : { from: draft.to, to: draft.from, date: draft.endDate };
  const transports = await catalog.getTransports({ ...route, people, mode });
  const item = transports.find((other) => other.code === code && other.from === from && other.to === to);
  return item ? { ...pick, item, people } : null;
}

// Transportasi lebih dulu, karena tanggal check-in mengikuti jam tibanya
export async function refitDraft(draft: TripDraft, catalog: Catalog): Promise<{ draft: TripDraft; lost: string[] }> {
  const lost: string[] = [];
  const refit = async (current: TripDraft, isTransport: boolean): Promise<TripDraft> => {
    const stale = stalePicks(current).filter(({ kind }) => (kind === "OUTBOUND" || kind === "RETURN") === isTransport);
    const found = new Map(
      await Promise.all(stale.map(async (pick) => [pick, await refitPick(pick, current, catalog)] as const)),
    );
    return {
      ...current,
      picks: current.picks.flatMap((pick) => {
        const next = found.has(pick) ? found.get(pick) : pick;
        if (!next) lost.push(pickName(pick));
        return next ? [next] : [];
      }),
    };
  };

  return { draft: await refit(await refit(draft, true), false), lost };
}
