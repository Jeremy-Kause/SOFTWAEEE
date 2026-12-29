// Cek PIN; 3 kali salah terkunci 15 menit (SPEC.md bagian 4). Dipakai sebelum setiap persetujuan.
import { db } from "@buywaee/db";
import { verifyPassword } from "better-auth/crypto";
import { toWib } from "../catalog/wib";
import { AppError } from "../errors";

const MAX_ATTEMPTS = 3;
const LOCK_MS = 15 * 60 * 1000;

function lockedError(until: Date): AppError {
    const lockedUntil = toWib(until);
    const clock = lockedUntil.slice(11, 16).replace(":", ".");
    return new AppError("PIN_LOCKED", `PIN terkunci 15 menit. Bisa dicoba lagi pukul ${clock}.`, { lockedUntil });
}

// Transaksinya sendiri, di luar pembayaran: hitungan salah tetap tersimpan walau pembayarannya batal.
export async function verifyPin(userId: string, pin: string): Promise<void> {
    const error = await db.$transaction(async (tx) => {
        // Update tanpa perubahan ini mengunci profilnya, supaya tebakan bersamaan dihitung satu per satu
        const profile = await tx.profile.update({ where: { id: userId }, data: { pinAttempts: { increment: 0 } } });
        const now = new Date(); // jam server, bukan DEMO_NOW
        if (profile.pinLockedUntil && profile.pinLockedUntil > now) return lockedError(profile.pinLockedUntil);

        const isCorrect = await verifyPassword({ hash: profile.pinHash, password: pin });
        const attempts = isCorrect ? 0 : profile.pinAttempts + 1;
        const lockedUntil = attempts >= MAX_ATTEMPTS ? new Date(now.getTime() + LOCK_MS) : null;
        await tx.profile.update({
            where: { id: userId },
            data: { pinAttempts: lockedUntil ? 0 : attempts, pinLockedUntil: lockedUntil },
        });

        if (isCorrect) return null;
        if (lockedUntil) return lockedError(lockedUntil);
        const attemptsLeft = MAX_ATTEMPTS - attempts;
        return new AppError("PIN_WRONG", `PIN salah. Sisa ${attemptsLeft} kali sebelum terkunci 15 menit.`, {
            attemptsLeft,
        });
    });
    // Dilempar setelah transaksinya tersimpan
    if (error) throw error;
}
