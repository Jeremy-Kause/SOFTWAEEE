// Panel simulasi gangguan terhubung langsung ke POST /api/demo/disrupt.
"use client";

import type { Plan } from "@buywaee/contracts";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertTriangleIcon, ArrowRightIcon, ClockIcon, WrenchIcon } from "@/components/ui/icons";
import { useSession } from "@/hooks/use-session";
import { isApiClientError, triggerDemoDisrupt } from "@/lib/api-client";
import { travelModeLabel } from "@/lib/format";

export function DisruptionSimulatorPanel({ plan }: { plan: Plan }) {
  const router = useRouter();
  const { refreshPlans } = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (plan.status === "DRAFT") return null;

  if (plan.status === "DISRUPTED") {
    return (
      <Card className="space-y-3 border-[var(--danger-line)] bg-[var(--danger-wash)] p-5">
        <div className="flex items-center gap-2 text-[var(--danger-ink)]">
          <AlertTriangleIcon size={16} />
          <h2 className="text-[14px] font-semibold text-[var(--ink-1)]">Gangguan Aktif</h2>
        </div>
        <p className="text-[12px] leading-relaxed text-[var(--ink-2)]">{plan.disruption?.reason}</p>
        <Button variant="danger" fullWidth onClick={() => router.push(`/trips/${plan.id}/repair`)}>
          <WrenchIcon size={14} />
          Lihat Perbaikan
          <ArrowRightIcon size={14} />
        </Button>
      </Card>
    );
  }

  const outbound =
    plan.items.find((i) => i.type === "TRANSPORT" && i.status === "ACTIVE" && !i.dependsOnItemId) ??
    plan.items.find((i) => i.type === "TRANSPORT" && i.status === "ACTIVE");

  const trigger = async (type: "CANCELED" | "DELAYED", delayMinutes?: number) => {
    if (!outbound || busy) return;
    setError(null);
    setBusy(true);
    try {
      const updated = await triggerDemoDisrupt({
        itemId: outbound.id,
        type,
        delayMinutes: type === "DELAYED" ? (delayMinutes ?? 240) : null,
      });
      await refreshPlans();
      router.push(`/trips/${updated.id}/repair?autoRepair=1`);
    } catch (err: unknown) {
      setError(isApiClientError(err) ? err.message : "Gagal memicu simulasi gangguan.");
      setBusy(false);
    }
  };

  return (
    <Card elevated className="space-y-3 p-5">
      <div>
        <h2 className="text-[14px] font-semibold text-[var(--ink-1)]">Simulasi Gangguan</h2>
        <p className="mt-0.5 text-[12px] text-[var(--ink-3)]">Uji bagaimana sistem dan agen memulihkan rencana.</p>
      </div>

      {error ? <Alert tone="danger">{error}</Alert> : null}

      <div className="space-y-2">
        <Button variant="danger" fullWidth disabled={busy || !outbound} onClick={() => void trigger("CANCELED")}>
          <AlertTriangleIcon size={14} />
          {busy ? "Memproses…" : `${travelModeLabel(outbound?.mode ?? "TRAIN")} Pergi Dibatalkan`}
        </Button>
        <Button variant="secondary" fullWidth disabled={busy || !outbound} onClick={() => void trigger("DELAYED", 240)}>
          <ClockIcon size={14} />
          Terlambat 4 Jam
        </Button>
        <Button variant="ghost" fullWidth size="sm" disabled={busy || !outbound} onClick={() => void trigger("DELAYED", 30)}>
          Terlambat 30 Menit (Aman)
        </Button>
      </div>
    </Card>
  );
}
