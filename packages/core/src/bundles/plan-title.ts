// Judul rencana dari kota dan tanggalnya, mis. "Jakarta–Yogyakarta, 5–7 Februari".
import { dateRange } from "./date-range";

export function planTitle(from: string, to: string, startDate: string, endDate: string): string {
    return `${from}–${to}, ${dateRange(startDate, endDate)}`;
}
