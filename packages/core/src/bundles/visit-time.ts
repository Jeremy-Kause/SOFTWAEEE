// Jam kunjungan wisata pada satu tanggal WIB (Docs/ERD.md, aturan 15).
import { fromWib } from "../catalog/wib";

const EARLIEST_START = "09:00";
const VISIT_MS = 2 * 60 * 60 * 1000;

export function visitTime(date: string, openTime: string): { startAt: Date; endAt: Date } {
    const startAt = fromWib(date, openTime > EARLIEST_START ? openTime : EARLIEST_START);

    return { startAt, endAt: new Date(startAt.getTime() + VISIT_MS) };
}
