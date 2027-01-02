// Hitungan murni draf pilihan sendiri: tanggal menginap, jam kunjungan, bentrok jadwal, dan isi POST /api/plans.
// Aturannya mengikuti Docs/ERD.md aturan 15; keputusan akhirnya tetap di server.
import type { Attraction, CreatePlanRequest, PlanItemInput, Room, Transport } from "@buywaee/contracts";
import { countBillablePeople } from "@/lib/format";
import { addDays, daysBetween } from "@/lib/search-helpers";
import { CATALOG_DATES } from "@/lib/stations";

const GAP_MS = 60 * 60_000;

// people: jumlah orang berbayar saat dipilih, karena harganya sudah dihitung untuk jumlah itu
export type TripPick = { people: number } & (
  | { kind: "OUTBOUND"; item: Transport }
  | { kind: "RETURN"; item: Transport }
  | { kind: "HOTEL"; item: Room; checkIn: string; checkOut: string }
  | { kind: "ATTRACTION"; item: Attraction; date: string }
);
export type PickOf<Kind extends TripPick["kind"]> = Extract<TripPick, { kind: Kind }>;

export interface TripDraft {
  from: string; // ID kota
  to: string;
  roundTrip: boolean;
  startDate: string;
  endDate: string; // tanggal pulang, atau check-out kalau sekali jalan
  adults: number;
  childAges: number[];
  picks: TripPick[];
}

export const payingPeople = ({ adults, childAges }: Pick<TripDraft, "adults" | "childAges">) =>
  countBillablePeople(adults, childAges);

export const findPick = <Kind extends TripPick["kind"]>({ picks }: TripDraft, kind: Kind) =>
  picks.find((pick): pick is PickOf<Kind> => pick.kind === kind);

const visitsOf = ({ picks }: TripDraft) => picks.filter((pick): pick is PickOf<"ATTRACTION"> => pick.kind === "ATTRACTION");

// Check-in mengikuti tanggal tiba, jadi kereta atau bus malam tidak membuat kamarnya kosong semalam
export function stayDates(draft: TripDraft): { checkIn: string; checkOut: string; nights: number } {
  const outbound = findPick(draft, "OUTBOUND");
  const checkIn = outbound ? outbound.item.arriveAt.slice(0, 10) : draft.startDate;
  return { checkIn, checkOut: draft.endDate, nights: daysBetween(checkIn, draft.endDate) };
}

const samePick = (a: TripPick, b: TripPick) =>
  a.kind === b.kind && (a.kind !== "ATTRACTION" || a.item.id === (b as PickOf<"ATTRACTION">).item.id);

export const withoutPick = (draft: TripDraft, pick: TripPick): TripDraft => ({
  ...draft,
  picks: draft.picks.filter((other) => !samePick(pick, other)),
});

// Satu transportasi per arah dan satu hotel; tempat wisata boleh lebih dari satu
export const withPick = (draft: TripDraft, pick: TripPick): TripDraft => ({
  ...draft,
  picks: [...withoutPick(draft, pick).picks, pick],
});

// Lama perjalanan tetap sama saat tanggal berangkatnya digeser
export function moveStart(draft: TripDraft, startDate: string): TripDraft {
  const shift = daysBetween(draft.startDate, startDate);
  const moved = (date: string) => {
    const next = addDays(date, shift);
    return next > CATALOG_DATES.last ? CATALOG_DATES.last : next;
  };
  return {
    ...draft,
    startDate,
    endDate: moved(draft.endDate),
    picks: draft.picks.map((pick) => (pick.kind === "ATTRACTION" ? { ...pick, date: moved(pick.date) } : pick)),
  };
}

// Pilihan yang harga atau jadwalnya tidak berlaku lagi setelah tanggal, jumlah orang, atau transportasinya berubah
export function stalePicks(draft: TripDraft): TripPick[] {
  const people = payingPeople(draft);
  const { checkIn, checkOut } = stayDates(draft);
  return draft.picks.filter((pick) => {
    if (pick.people !== people) return true;
    if (pick.kind === "HOTEL") return pick.checkIn !== checkIn || pick.checkOut !== checkOut;
    if (pick.kind === "ATTRACTION") return false;
    return !pick.item.departAt.startsWith(pick.kind === "OUTBOUND" ? draft.startDate : draft.endDate);
  });
}

// Sama dengan visitTime di server: mulai pukul 09.00 atau saat buka, selama 2 jam
export function visitTimes(
  { openTime }: Pick<Attraction, "openTime">,
  date: string,
  utcOffset = 7,
): { startAt: string; endAt: string } {
  const start = openTime > "09:00" ? openTime : "09:00";
  const end = `${String(Number(start.slice(0, 2)) + 2).padStart(2, "0")}${start.slice(2)}`;
  const at = (clock: string) => `${date}T${clock}:00+0${utcOffset}:00`;
  return { startAt: at(start), endAt: at(end) };
}

// Hari yang bisa dipakai berwisata. Kosong berarti bebas, karena belum ada transportasi atau hotel.
export function visitDays(draft: TripDraft): string[] {
  if (draft.picks.every(({ kind }) => kind === "ATTRACTION")) return [];
  const { checkIn, nights } = stayDates(draft);
  return Array.from({ length: Math.max(0, nights) + 1 }, (_, day) => addDays(checkIn, day));
}

const clock = (isoDateTime: string) => isoDateTime.slice(11, 16).replace(":", ".");
const gapMs = (from: string, to: string) => Date.parse(to) - Date.parse(from);

// Alasan satu kunjungan tidak muat di draf, atau null kalau cocok
export function visitClash(draft: TripDraft, attraction: Attraction, date: string, utcOffset = 7): string | null {
  const days = visitDays(draft);
  if (days.length && !days.includes(date)) return "Di luar tanggal perjalanan";

  const visit = visitTimes(attraction, date, utcOffset);
  const arriveAt = findPick(draft, "OUTBOUND")?.item.arriveAt;
  if (arriveAt && gapMs(arriveAt, visit.startAt) < GAP_MS) {
    return `Mulai ${clock(visit.startAt)}, Anda baru tiba ${clock(arriveAt)}`;
  }
  const leaveAt = findPick(draft, "RETURN")?.item.departAt;
  if (leaveAt && gapMs(visit.endAt, leaveAt) < GAP_MS) {
    return `Selesai ${clock(visit.endAt)}, jadwal pulang berangkat ${clock(leaveAt)}`;
  }

  for (const other of visitsOf(draft)) {
    if (other.item.id === attraction.id) continue;
    const taken = visitTimes(other.item, other.date, utcOffset);
    if (gapMs(visit.startAt, taken.endAt) > 0 && gapMs(taken.startAt, visit.endAt) > 0) {
      return `Bentrok dengan ${other.item.name}, ${clock(taken.startAt)}–${clock(taken.endAt)}`;
    }
  }
  return null;
}

// Masalah yang harus diselesaikan sebelum drafnya bisa dikonfirmasi
export function draftIssues(draft: TripDraft, utcOffset = 7): string[] {
  const issues: string[] = [];
  const outbound = findPick(draft, "OUTBOUND");
  const inbound = findPick(draft, "RETURN");
  if (outbound && inbound && gapMs(outbound.item.arriveAt, inbound.item.departAt) < GAP_MS) {
    issues.push("Jadwal pulang berangkat sebelum Anda tiba. Pilih jadwal pulang lain.");
  }
  if (findPick(draft, "HOTEL") && stayDates(draft).nights < 1) {
    issues.push("Anda baru tiba di hari pulang, jadi hotelnya tidak terpakai.");
  }

  const visits = visitsOf(draft);
  const others = draft.picks.filter(({ kind }) => kind !== "ATTRACTION");
  visits.forEach(({ item, date }, index) => {
    const reason = visitClash({ ...draft, picks: [...others, ...visits.slice(0, index)] }, item, date, utcOffset);
    if (reason) issues.push(`${item.name}: ${reason[0].toLowerCase()}${reason.slice(1)}.`);
  });
  return issues;
}

export const draftTotal = ({ picks }: TripDraft) => picks.reduce((sum, { item }) => sum + item.totalPrice, 0);

const toItemInput = (pick: TripPick): PlanItemInput => {
  if (pick.kind === "HOTEL") {
    return { type: "HOTEL", refId: pick.item.roomId, checkIn: pick.checkIn, checkOut: pick.checkOut };
  }
  if (pick.kind === "ATTRACTION") return { type: "ATTRACTION", refId: pick.item.id, date: pick.date };
  return { type: "TRANSPORT", refId: pick.item.id };
};

export function toPlanRequest({ from, to, adults, childAges, picks }: TripDraft): CreatePlanRequest {
  const dates = picks
    .flatMap((pick) => {
      if (pick.kind === "HOTEL") return [pick.checkIn, pick.checkOut];
      return pick.kind === "ATTRACTION" ? [pick.date] : [pick.item.departAt.slice(0, 10)];
    })
    .sort();
  const hasTransport = picks.some(({ kind }) => kind === "OUTBOUND" || kind === "RETURN");
  return {
    from: hasTransport ? from : to, // tanpa transportasi, judulnya cukup nama kotanya
    to,
    startDate: dates[0],
    endDate: dates[dates.length - 1],
    adults,
    childAges,
    budget: null,
    items: picks.map(toItemInput),
  };
}
