// Simpan pilihan perbaikan dan tahan kursinya 15 menit; pilihan lama dibatalkan (Docs/ERD.md, aturan 7).
import { db } from "@buywaee/db";
import { AppError } from "../errors";
import type { PickedOption } from "./pick-options";
import { repairOptionInclude, type RepairOptionRow } from "./repair-options";
import { repairReason } from "./repair-reason";

const HOLD_MS = 15 * 60 * 1000;

export async function saveOptions(disruptionId: string, options: PickedOption[]): Promise<RepairOptionRow[]> {
    return db.$transaction(async (tx) => {
        // Update bersyarat ini mengunci gangguannya, supaya dua permintaan bersamaan tidak menyimpan dua set pilihan
        const { count } = await tx.disruption.updateMany({
            where: { id: disruptionId, status: "OPEN" },
            data: { status: "OPEN" },
        });
        if (!count) throw new AppError("INVALID_STATUS", "Gangguan ini sudah selesai ditangani.");

        await tx.repairOption.updateMany({
            where: { disruptionId, status: "PROPOSED" },
            data: { status: "REJECTED" },
        });

        const expiresAt = new Date(Date.now() + HOLD_MS); // jam server, bukan DEMO_NOW
        const rows: RepairOptionRow[] = [];
        for (const { label, isRecommended, candidate } of options) {
            const row = await tx.repairOption.create({
                data: {
                    disruptionId,
                    label,
                    isRecommended,
                    reason: repairReason(label, candidate),
                    notes: candidate.notes,
                    priceDiff: candidate.priceDiff,
                    status: "PROPOSED",
                    expiresAt,
                    changes: { create: candidate.changes },
                },
                include: repairOptionInclude,
            });
            rows.push(row);
        }
        return rows;
    });
}
