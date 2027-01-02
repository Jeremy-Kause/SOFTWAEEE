// Kurangi saldo simulasi secara bersyarat di dalam transaksi pembayaran atau perbaikan.
import { AppError } from "../errors";
import type { Tx } from "./stock";

export async function takeBalance(tx: Tx, userId: string, amount: number): Promise<void> {
    const { count } = await tx.profile.updateMany({
        where: { id: userId, balance: { gte: amount } },
        data: { balance: { decrement: amount } },
    });
    if (count) return;

    const { balance } = await tx.profile.findUniqueOrThrow({ where: { id: userId }, select: { balance: true } });
    const shortage = amount - balance;
    throw new AppError(
        "INSUFFICIENT_BALANCE",
        `Saldo kurang Rp${shortage.toLocaleString("id-ID")}. Pilih hotel atau transportasi yang lebih murah.`,
        { shortage },
    );
}
