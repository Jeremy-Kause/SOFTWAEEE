// Simulasi gangguan pada satu transportasi: dibatalkan atau terlambat. Setelahnya asisten langsung mencari pengganti.
"use client";

import type { DisruptRequest, Plan } from "@buywaee/contracts";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SelectField } from "@/components/ui/input";
import { useSession } from "@/hooks/use-session";
import { isApiClientError, triggerDemoDisrupt } from "@/lib/api-client";
import { itemName } from "@/lib/format";

const DISRUPTIONS: { label: string; request: Omit<DisruptRequest, "itemId"> }[] = [
  { label: "Dibatalkan", request: { type: "CANCELED", delayMinutes: null } },
  { label: "Terlambat 4 jam", request: { type: "DELAYED", delayMinutes: 240 } },
  { label: "Terlambat 30 menit", request: { type: "DELAYED", delayMinutes: 30 } },
];

export function DisruptionSimulatorPanel({ plan }: { plan: Plan }) {
  const router = useRouter();
  const { refreshPlans } = useSession();
  const rides = plan.items.filter(({ type, status }) => type === "TRANSPORT" && status === "ACTIVE");
  const [itemId, setItemId] = useState(rides[0]?.id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!itemId) return null;

  const trigger = async (request: Omit<DisruptRequest, "itemId">) => {
    setError(null);
    setBusy(true);
    try {
      await triggerDemoDisrupt({ itemId, ...request });
      await refreshPlans();
      router.push(`/trips/${plan.id}/repair?autoRepair=1`);
    } catch (err: unknown) {
      setError(isApiClientError(err) ? err.message : "Gangguan belum bisa disimulasikan. Coba lagi.");
      setBusy(false);
    }
  };

  return (
    <Card tone="outline" className="space-y-3 p-6">
      <h2 className="text-lg">Simulasi gangguan</h2>
      {error ? <Alert tone="danger">{error}</Alert> : null}
      <SelectField id="gangguan" label="Yang terganggu" value={itemId} onChange={(event) => setItemId(event.target.value)}>
        {rides.map((ride) => (
          <option key={ride.id} value={ride.id}>
            {itemName(ride)} ke {ride.city}
          </option>
        ))}
      </SelectField>
      <div className="grid gap-2">
        {DISRUPTIONS.map(({ label, request }) => (
          <Button key={label} variant="outline" disabled={busy} onClick={() => void trigger(request)}>
            {label}
          </Button>
        ))}
      </div>
    </Card>
  );
}
