// Jam kunjungan wisata pada satu tanggal, dalam jam lokal kotanya (Docs/ERD.md, aturan 15).
import { fromLocal } from "../catalog/wib";

const EARLIEST_START = "09:00";
const VISIT_MS = 2 * 60 * 60 * 1000;

export function visitTime(date: string, openTime: string, utcOffset = 7): { startAt: Date; endAt: Date } {
    const startAt = fromLocal(date, openTime > EARLIEST_START ? openTime : EARLIEST_START, utcOffset);

    return { startAt, endAt: new Date(startAt.getTime() + VISIT_MS) };
}
