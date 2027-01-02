// Perjalanan yang sudah dibayar dianggap selesai sehari setelah tanggal pulang. Draf tidak pernah selesai.
import { toWib } from "../catalog/wib";
import { demoNow } from "../clock";

export const isFinished = ({ status, endDate }: { status: string; endDate: Date }): boolean =>
    status !== "DRAFT" && toWib(endDate).slice(0, 10) < toWib(demoNow()).slice(0, 10);
