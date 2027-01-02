// Fungsi bantu murni untuk pencarian manual: parsing usia anak, arah pergi/pulang, dan cek jadwal cepat.
import type { PlanItem, PlanItemInput } from "@buywaee/contracts";

export type { PlanItemInput };

export interface SearchBasketEntry {
  preview: PlanItem;
  input: PlanItemInput;
  leg?: "OUTBOUND" | "RETURN";
}

export function parseChildAges(raw: string): number[] {
  return raw
    .split(/[,\s]+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map(Number)
    .filter((age) => Number.isInteger(age) && age >= 0 && age <= 17);
}

export function nextDateIso(dateIso: string): string {
  const ms = Date.parse(`${dateIso}T12:00:00Z`);
  if (Number.isNaN(ms)) return dateIso;
  return new Date(ms + 86_400_000).toISOString().slice(0, 10);
}

export function clampEndDate(startDate: string, endDate: string): string {
  if (!startDate || !endDate) return endDate || startDate;
  return endDate < startDate ? startDate : endDate;
}

export function defaultVisitDate(startDate: string, endDate: string): string {
  return endDate > startDate ? nextDateIso(startDate) : startDate;
}

export function resolveTransportLegQuery(
  direction: "OUTBOUND" | "RETURN",
  fromCity: string,
  toCity: string,
  startDate: string,
  endDate: string,
): { from: string; to: string; date: string } {
  if (direction === "RETURN") {
    return { from: toCity, to: fromCity, date: endDate };
  }
  return { from: fromCity, to: toCity, date: startDate };
}

const GAP_MS = 60 * 60_000;

// shortcut: hanya cek jeda 60 menit terhadap transportasi pergi; validasi jadwal penuh tetap di server (schedule.ts)
export function detectManualScheduleIssue(entries: SearchBasketEntry[]): string | null {
  const outbound =
    entries.find((e) => e.preview.type === "TRANSPORT" && e.leg !== "RETURN")?.preview ??
    entries.find((e) => e.preview.type === "TRANSPORT")?.preview;
  if (!outbound) return null;

  const arriveMs = Date.parse(outbound.endAt);
  for (const entry of entries) {
    if (entry.preview.id === outbound.id) continue;
    if (entry.preview.type === "ATTRACTION" && Date.parse(entry.preview.startAt) - arriveMs < GAP_MS) {
      return `Kunjungan ${entry.preview.title.split("·")[0].trim()} harus mulai minimal 60 menit setelah transportasi pergi tiba.`;
    }
    if (entry.preview.type === "TRANSPORT" && entry.leg === "RETURN" && Date.parse(entry.preview.startAt) - arriveMs < GAP_MS) {
      return "Transportasi pulang harus berangkat minimal 60 menit setelah transportasi pergi tiba.";
    }
  }
  return null;
}
