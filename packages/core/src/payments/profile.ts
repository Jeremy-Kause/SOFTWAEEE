// Nama dan saldo pengguna (Docs/API.md, endpoint 2).
import type { Me } from "@buywaee/contracts";
import { db } from "@buywaee/db";

export function getProfile(userId: string): Promise<Me> {
    return db.profile.findUniqueOrThrow({ where: { id: userId }, select: { fullName: true, balance: true } });
}
