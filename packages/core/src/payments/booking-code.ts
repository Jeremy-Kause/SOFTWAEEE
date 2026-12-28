// Kode pesanan simulasi, mis. "TWX7K2".
import { randomInt } from "node:crypto";

const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // tanpa I, O, 0, dan 1 yang mudah tertukar

export function bookingCode(): string {
    return `TW${Array.from({ length: 4 }, () => CHARS[randomInt(CHARS.length)]).join("")}`;
}
