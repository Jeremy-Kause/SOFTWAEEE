// Halaman Konfirmasi. Menentukan apa yang sedang disetujui dari status rencana dan alamat halamannya.
"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ConfirmForm } from "@/components/confirm/confirm-form";
import { ConfirmReceiptCard } from "@/components/confirm/confirm-receipt-card";
import { PageBand } from "@/components/layout/page-band";
import { PlanLoading, PlanStatusPage } from "@/components/trip/plan-status-page";
import { usePlan } from "@/hooks/use-plan";
import { findApproval, type Approval } from "@/lib/approval";
import { PHOTOS } from "@/lib/artwork";
import { formatDateRange, formatPeople } from "@/lib/format";
import { planDestinations } from "@/lib/plan-items";

const TITLE = { PAY: "Konfirmasi", REPAIR: "Setujui perubahan", REFUND: "Kembalikan dana" };
const DONE = { PAY: "Pembayaran berhasil", REPAIR: "Rencana diperbarui", REFUND: "Dana dikembalikan" };

export function ConfirmView({ planId }: { planId: string }) {
  const searchParams = useSearchParams();
  const { plan, error, reload, setPlan } = usePlan(planId);
  const [done, setDone] = useState<Approval["kind"] | null>(null);

  if (done) return <ConfirmReceiptCard planId={planId} title={DONE[done]} />;
  if (error) return <PlanStatusPage title="Rencana tidak ditemukan" message={error} />;
  if (!plan) return <PlanLoading />;

  const approval = findApproval(plan, searchParams.get("mode"), searchParams.get("optionId"));
  if (!approval) {
    return plan.status === "DISRUPTED" ? (
      <PlanStatusPage
        title="Pilihan itu sudah tidak berlaku"
        message="Susun pilihan pengganti yang baru, lalu setujui salah satunya."
        action={{ href: `/trips/${planId}/repair`, label: "Lihat pilihan pengganti" }}
      />
    ) : (
      <PlanStatusPage
        title="Sudah disetujui"
        message="Rencana ini sudah dibayar dan tidak ada perubahan yang menunggu."
        action={{ href: `/trips/${planId}`, label: "Lihat perjalanan" }}
      />
    );
  }

  return (
    <>
      <PageBand
        photo={PHOTOS.islands}
        title={TITLE[approval.kind]}
        subtitle={`${planDestinations(plan)}, ${formatDateRange(plan.startDate, plan.endDate)}, ${formatPeople(plan.adults, plan.childAges)}`}
        back={
          approval.kind === "PAY"
            ? { href: "/trips", label: "Perjalanan saya" }
            : { href: `/trips/${planId}/repair`, label: "Pilihan pengganti" }
        }
      />
      <ConfirmForm
        plan={plan}
        approval={approval}
        onUpdated={setPlan}
        onReload={reload}
        onDone={() => setDone(approval.kind)}
      />
    </>
  );
}
