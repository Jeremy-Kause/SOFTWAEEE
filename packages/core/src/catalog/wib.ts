// Tulis waktu dalam WIB dengan akhiran +07:00, sesuai Docs/API.md.
const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

export function toWib(date: Date): string {
    return new Date(date.getTime() + WIB_OFFSET_MS).toISOString().slice(0, 19) + "+07:00";
}