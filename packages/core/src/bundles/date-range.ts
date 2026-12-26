// Rentang tanggal dalam bahasa Indonesia, mis. "5–7 Februari" atau "30 Januari–2 Februari".
const dayFormat = new Intl.DateTimeFormat("id-ID", { day: "numeric", timeZone: "UTC" });
const dayMonthFormat = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", timeZone: "UTC" });

export function dateRange(startDate: string, endDate: string): string {
    const end = dayMonthFormat.format(new Date(endDate));
    if (startDate === endDate) return end;

    const sameMonth = startDate.slice(0, 7) === endDate.slice(0, 7);
    const start = (sameMonth ? dayFormat : dayMonthFormat).format(new Date(startDate));
    return `${start}–${end}`;
}
