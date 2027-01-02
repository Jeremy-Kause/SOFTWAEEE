// Fungsi format rupiah, tanggal, jam lokal, durasi, dan label kontrak untuk seluruh halaman web.
import type { Plan, PlanItem, RepairOption } from "@buywaee/contracts";

export type BadgeTone = "earth" | "safe" | "warn" | "danger" | "neutral";

const MONTH_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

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
  if (diff === 0) return "Tidak ada selisih biaya";
  if (diff < 0) return `Kembali ${formatRupiah(Math.abs(diff))}`;
  return `Tambah ${formatRupiah(diff)}`;
}

export function formatDateId(dateIso: string, withDay = false): string {
  const [year, month, day] = dateIso.slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return dateIso;
  const dateObj = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  const prefix = withDay ? `${DAY_ID[dateObj.getUTCDay()]}, ` : "";
  return `${prefix}${day} ${MONTH_ID[month - 1]} ${year}`;
}

export function formatDateRange(startDate: string, endDate: string): string {
  const [sy, sm, sd] = startDate.slice(0, 10).split("-").map(Number);
  const [ey, em, ed] = endDate.slice(0, 10).split("-").map(Number);
  if (!sy || !sm || !sd || !ey || !em || !ed) return `${startDate} – ${endDate}`;
  if (sy === ey && sm === em) {
    return `${sd}–${ed} ${SHORT_MONTH_ID[sm - 1]} ${sy}`;
  }
  return `${sd} ${SHORT_MONTH_ID[sm - 1]} – ${ed} ${SHORT_MONTH_ID[em - 1]} ${ey}`;
}

const ZONE_ID: Record<string, string> = { "+07:00": "WIB", "+08:00": "WITA", "+09:00": "WIT" };

// API sudah mengirim jam lokal kotanya; akhiran zonanya menentukan WIB, WITA, atau WIT
export function formatTime(isoDateTime: string): string {
  const match = isoDateTime.match(/T(\d{2}):(\d{2})/);
  if (!match) return isoDateTime;
  return `${match[1]}.${match[2]} ${ZONE_ID[isoDateTime.slice(-6)] ?? "WIB"}`;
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

export function formatCountdown(remainingSeconds: number): string {
  const clamped = Math.max(0, Math.floor(remainingSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}

export function planStatusMeta(status: Plan["status"]): { label: string; tone: BadgeTone } {
  switch (status) {
    case "ACTIVE":
      return { label: "Dijaga · Aman", tone: "safe" };
    case "DISRUPTED":
      return { label: "Ada Gangguan", tone: "danger" };
    case "DRAFT":
      return { label: "Draf · Belum Dibayar", tone: "earth" };
  }
}

export function itemStatusMeta(status: PlanItem["status"]): { label: string; tone: BadgeTone } {
  switch (status) {
    case "ACTIVE":
      return { label: "Aman", tone: "safe" };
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

export function repairLabelMeta(label: RepairOption["label"]): { title: string; subtitle: string } {
  switch (label) {
    case "CHEAPEST":
      return { title: "Paling Hemat", subtitle: "Menjaga biaya tetap efisien" };
    case "FASTEST":
      return { title: "Paling Cepat", subtitle: "Tiba paling awal tanpa mengubah jadwal lain" };
    case "COMFORTABLE":
      return { title: "Paling Nyaman", subtitle: "Moda setara dan waktu tiba ramah anak" };
    case "MANUAL":
      return { title: "Pilihan Sendiri", subtitle: "Pengganti yang kamu pilih dari katalog" };
    case "KEEP":
      return { title: "Lanjutkan Jadwal", subtitle: "Pesanan lain tidak ikut terdampak" };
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
      return "Keluarga";
    case "AGENT":
      return "Agen AI";
    case "SYSTEM":
      return "Sistem";
  }
}
