// Hitung kursi yang sedang ditahan pilihan perbaikan (Docs/ERD.md, aturan 7).
export type SeatHold = { disruptionId: string; transportId: string; seats: number; expiresAt: Date };

export function countHeldSeats(holds: SeatHold[], now: Date): Map<string, number> {
    const held = new Map<string, number>();
    const counted = new Set<string>();

    for (const hold of holds) {
        const key = `${hold.disruptionId}:${hold.transportId}`;
        if (hold.expiresAt <= now || counted.has(key)) continue;

        counted.add(key);
        held.set(hold.transportId, (held.get(hold.transportId) ?? 0) + hold.seats);
    }

    return held;
}