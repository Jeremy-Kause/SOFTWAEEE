// Konfirmasi sebelum satu rencana dihapus selamanya.
"use client";

import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { deletePlan, isApiClientError, type PlanSummary } from "@/lib/api-client";

interface DeletePlanDialogProps {
  plan: PlanSummary | null; // null berarti tertutup
  onClose: () => void;
  onDeleted: (plan: PlanSummary) => Promise<void>;
}

export function DeletePlanDialog({ plan, onClose, onDeleted }: DeletePlanDialogProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    if (busy) return;
    setError(null);
    onClose();
  };
  const confirm = async () => {
    if (!plan || busy) return;
    setBusy(true);
    setError(null);
    try {
      await deletePlan(plan.id);
      await onDeleted(plan);
    } catch (err: unknown) {
      setError(isApiClientError(err) ? err.message : "Belum berhasil dihapus. Coba lagi.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={plan !== null} onClose={close} title="Hapus rencana ini?" description={plan?.title}>
      <div className="space-y-5">
        <p>
          {plan?.status === "DRAFT"
            ? "Draf ini belum dibayar, jadi saldo Anda tidak berubah. Rencana yang dihapus tidak bisa dikembalikan."
            : "Tiket dan riwayat perjalanan ini ikut terhapus dan tidak bisa dikembalikan. Saldo Anda tidak berubah."}
        </p>
        {error ? <Alert tone="danger">{error}</Alert> : null}
        <div className="flex flex-wrap gap-2.5">
          <Button variant="danger" disabled={busy} onClick={() => void confirm()}>
            {busy ? "Menghapus…" : "Hapus"}
          </Button>
          <Button variant="ghost" disabled={busy} onClick={close}>
            Batal
          </Button>
        </div>
      </div>
    </Modal>
  );
}
