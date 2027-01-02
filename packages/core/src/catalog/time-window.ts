// Cek apakah jam berangkat masuk rentang pagi, siang sampai sore, atau malam (kontrak timeWindow).
const WINDOWS = { MORNING: ["05:00", "12:00"], AFTERNOON: ["12:00", "18:00"], EVENING: ["18:00", "24:00"] } as const;

export type TimeWindow = keyof typeof WINDOWS;

// localTime: teks waktu lokal, mis. "2027-02-05T08:00:00+07:00"
export function isInTimeWindow(localTime: string, timeWindow: TimeWindow): boolean {
    const clock = localTime.slice(11, 16);
    const [start, end] = WINDOWS[timeWindow];
    return clock >= start && clock < end;
}
