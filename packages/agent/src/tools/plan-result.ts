// Ringkas rencana untuk model. Nama penumpang dan riwayat tidak diperlukan untuk menyusun atau memperbaiki rencana.
import type { Plan } from "@buywaee/contracts";

export function toPlanResult({ passengers: _passengers, history: _history, ...plan }: Plan) {
  return plan;
}
