// Tulis dan baca waktu dalam jam lokal kota: WIB, WITA, atau WIT, dengan akhiran zonanya sesuai Docs/API.md.
const HOUR_MS = 60 * 60 * 1000;
const WIB = 7;
const ZONE_NAMES: Record<number, string> = { 7: "WIB", 8: "WITA", 9: "WIT" };

// utcOffset: 7 WIB, 8 WITA, 9 WIT (kolom cities.utcOffset)
export function toLocal(date: Date, utcOffset: number): string {
    return `${new Date(date.getTime() + utcOffset * HOUR_MS).toISOString().slice(0, 19)}+0${utcOffset}:00`;
}

// Kebalikannya: tanggal YYYY-MM-DD dan jam HH:mm lokal menjadi Date.
export function fromLocal(date: string, time: string, utcOffset: number): Date {
    return new Date(`${date}T${time}:00+0${utcOffset}:00`);
}

// Zona dari teks waktu buatan toLocal, mis. "2027-02-05T08:00:00+08:00" menjadi 8
export const offsetOf = (localTime: string) => Number(localTime.slice(20, 22));

export const zoneName = (utcOffset: number) => ZONE_NAMES[utcOffset] ?? `UTC+${utcOffset}`;

export const toWib = (date: Date) => toLocal(date, WIB);
export const fromWib = (date: string, time: string) => fromLocal(date, time, WIB);
