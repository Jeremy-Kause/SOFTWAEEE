// Judul rencana dari kota dan tanggalnya, mis. "Jakarta–Yogyakarta, 5–7 Februari".
import { dateRange } from "./date-range";

// cities: kota asal lalu kota yang dituju berurutan. Kembali ke kota asal tidak ditulis.
export function planTitle(cities: string[], startDate: string, endDate: string): string {
    const isRoundTrip = cities.length > 1 && cities[cities.length - 1] === cities[0];
    return `${(isRoundTrip ? cities.slice(0, -1) : cities).join("–")}, ${dateRange(startDate, endDate)}`;
}
