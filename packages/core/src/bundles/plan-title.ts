// Judul rencana dari kota dan tanggalnya, mis. "Jakarta–Yogyakarta, 5–7 Februari".
const dayFormat = new Intl.DateTimeFormat("id-ID", { day: "numeric", timeZone: "UTC" });
const dayMonthFormat = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", timeZone: "UTC" });

export function planTitle(from: string, to: string, startDate: string, endDate: string): string {
    const route = `${from}–${to}`;
    const end = dayMonthFormat.format(new Date(endDate));
    if (startDate === endDate) return `${route}, ${end}`;

    const sameMonth = startDate.slice(0, 7) === endDate.slice(0, 7);
    const start = (sameMonth ? dayFormat : dayMonthFormat).format(new Date(startDate));
    return `${route}, ${start}–${end}`;
}
