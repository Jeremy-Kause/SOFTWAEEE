// Fungsi format rupiah, tanggal, jam lokal, durasi, dan label kontrak untuk seluruh halaman web.
import type { PlanItem, RepairOption } from "@buywaee/contracts";

export type BadgeTone = "info" | "solid" | "warn" | "danger" | "neutral";

const SHORT_MONTH_ID = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

const DAY_ID = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

export function formatRupiah(amount: number): string {
  const negative = amount < 0;
  const formatted = Math.abs(Math.round(amount))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${negative ? "-" : ""}Rp${formatted}`;
}

export function formatPriceDiff(diff: number): string {
  if (diff === 0) return "Tanpa biaya tambahan";
  if (diff < 0) return `Kembali ${formatRupiah(Math.abs(diff))}`;
  return `Tambah ${formatRupiah(diff)}`;
}

// "Jumat, 5 Feb", atau "Jum, 5 Feb" kalau ringkas
export function formatDay(dateIso: string, short = false): string {
  const [year, month, day] = dateIso.slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return dateIso;
  const name = DAY_ID[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
  return `${short ? name.slice(0, 3) : name}, ${day} ${SHORT_MONTH_ID[month - 1]}`;
}

export function formatDateRange(startDate: string, endDate: string): string {
  const [sy, sm, sd] = startDate.slice(0, 10).split("-").map(Number);
  const [ey, em, ed] = endDate.slice(0, 10).split("-").map(Number);
  if (!sy || !sm || !sd || !ey || !em || !ed) return `${startDate} – ${endDate}`;
  if (sy === ey && sm === em) {
    return `${sd === ed ? sd : `${sd}–${ed}`} ${SHORT_MONTH_ID[sm - 1]} ${sy}`;
  }
  return `${sd} ${SHORT_MONTH_ID[sm - 1]} – ${ed} ${SHORT_MONTH_ID[em - 1]} ${ey}`;
}

const ZONE_ID: Record<string, string> = { "+07:00": "WIB", "+08:00": "WITA", "+09:00": "WIT" };

// API sudah mengirim jam lokal kotanya; akhiran zonanya menentukan WIB, WITA, atau WIT
export const formatZone = (isoDateTime: string): string => ZONE_ID[isoDateTime.slice(-6)] ?? "WIB";
export const formatClock = (isoDateTime: string): string => isoDateTime.slice(11, 16).replace(":", ".");
export const formatTime = (isoDateTime: string): string => `${formatClock(isoDateTime)} ${formatZone(isoDateTime)}`;

// Selisih tanggal lokal, mis. 1 kalau tiba keesokan harinya
export const dayOffset = (startIso: string, endIso: string): number =>
  Math.round((Date.parse(endIso.slice(0, 10)) - Date.parse(startIso.slice(0, 10))) / 86_400_000);

export function formatTimeRange(startIso: string, endIso: string): string {
  const isSameZone = formatZone(startIso) === formatZone(endIso);
  const days = dayOffset(startIso, endIso);
  return `${isSameZone ? formatClock(startIso) : formatTime(startIso)}–${formatTime(endIso)}${days > 0 ? ` (+${days} hari)` : ""}`;
}

export function itemSchedule({ type, startAt, endAt }: Pick<PlanItem, "type" | "startAt" | "endAt">): string {
  return type === "HOTEL"
    ? `Check-in ${formatDay(startAt)}, ${dayOffset(startAt, endAt)} malam`
    : `${formatDay(startAt)}, ${formatTimeRange(startAt, endAt)}`;
}

export function formatShortDateTime(isoDateTime: string): string {
  const datePart = isoDateTime.slice(0, 10);
  const [, month, day] = datePart.split("-").map(Number);
  if (!month || !day || !isoDateTime.includes("T")) return isoDateTime;
  return `${day} ${SHORT_MONTH_ID[month - 1]}, ${formatTime(isoDateTime)}`;
}

export function formatDuration(startIso: string, endIso: string): string {
  const diffMs = Date.parse(endIso) - Date.parse(startIso);
  if (Number.isNaN(diffMs) || diffMs <= 0) return "–";
  const totalMinutes = Math.round(diffMs / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes} mnt`;
  if (minutes === 0) return `${hours} jam`;
  return `${hours} jam ${minutes} mnt`;
}

export function countBillablePeople(adults: number, childAges: number[]): number {
  return adults + childAges.filter((age) => age >= 3).length;
}

export const formatPeople = (adults: number, childAges: number[]): string =>
  childAges.length ? `${adults} dewasa, ${childAges.length} anak` : `${adults} dewasa`;

export function formatCountdown(remainingSeconds: number): string {
  const clamped = Math.max(0, Math.floor(remainingSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}

export function itemStatusMeta(status: PlanItem["status"]): { label: string; tone: BadgeTone } {
  switch (status) {
    case "ACTIVE":
      return { label: "Aman", tone: "info" };
    case "AFFECTED":
      return { label: "Terdampak", tone: "warn" };
    case "DISRUPTED":
      return { label: "Terganggu", tone: "danger" };
    case "REPLACED":
      return { label: "Diganti", tone: "neutral" };
    case "CANCELED":
      return { label: "Dibatalkan", tone: "neutral" };
  }
}

// Judul transportasi dari server memuat rutenya, mis. "KN 72 Jakarta–Yogyakarta"
export const itemName = ({ type, title, fromCity, city }: Pick<PlanItem, "type" | "title" | "fromCity" | "city">): string =>
  type === "TRANSPORT" ? title.replace(` ${fromCity}–${city}`, "") : title;

export function itemTypeLabel({ type, mode }: Pick<PlanItem, "type" | "mode">): string {
  if (type === "HOTEL") return "Hotel";
  return type === "ATTRACTION" ? "Wisata" : travelModeLabel(mode ?? "TRAIN");
}

export function repairLabel(label: RepairOption["label"]): string {
  switch (label) {
    case "CHEAPEST":
      return "Paling hemat";
    case "FASTEST":
      return "Paling cepat";
    case "COMFORTABLE":
      return "Paling nyaman";
    case "MANUAL":
      return "Pilihan Anda";
    case "KEEP":
      return "Tetap dengan jadwal ini";
  }
}

export function travelModeLabel(mode: "TRAIN" | "BUS" | "PLANE"): string {
  switch (mode) {
    case "TRAIN":
      return "Kereta";
    case "BUS":
      return "Bus";
    case "PLANE":
      return "Pesawat";
  }
}

export function actorLabel(actor: "USER" | "AGENT" | "SYSTEM"): string {
  switch (actor) {
    case "USER":
      return "Anda";
    case "AGENT":
      return "Asisten";
    case "SYSTEM":
      return "Sistem";
  }
}
