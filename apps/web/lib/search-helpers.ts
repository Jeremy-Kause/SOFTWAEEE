// Hitungan tanggal untuk pencarian: tambah hari, selisih hari, dan hari kunjungan bawaan.
const DAY_MS = 86_400_000;

export const addDays = (date: string, days: number): string =>
  new Date(Date.parse(date) + days * DAY_MS).toISOString().slice(0, 10);

export const daysBetween = (from: string, to: string): number => Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);

// Hari kedua, karena hari pertama biasanya habis di perjalanan
export const defaultVisitDate = (startDate: string, endDate: string): string =>
  endDate > startDate ? addDays(startDate, 1) : startDate;
