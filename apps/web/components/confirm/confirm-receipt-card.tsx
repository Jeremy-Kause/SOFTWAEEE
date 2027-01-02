// Tanda berhasil setelah rencana dibayar, diubah, atau dananya dikembalikan.
"use client";

import { useEffect } from "react";
import { PlanStatusPage } from "@/components/trip/plan-status-page";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/use-session";
import { formatRupiah } from "@/lib/format";
import Link from "next/link";

export function ConfirmReceiptCard({ planId, title }: { planId: string; title: string }) {
  const { profile } = useSession();

  // Formulirnya hilang, jadi pembaca layar diarahkan ke hasilnya
  useEffect(() => document.querySelector("h1")?.focus(), []);

  return (
    <PlanStatusPage
      title={title}
      message={profile ? `Saldo simulasi sekarang ${formatRupiah(profile.balance)}.` : "Perjalanan Anda sudah diperbarui."}
      action={{ href: `/trips/${planId}`, label: "Lihat perjalanan" }}
    >
      <Button asChild variant="outline">
        <Link href={`/trips/${planId}/tickets`}>Lihat tiket</Link>
      </Button>
    </PlanStatusPage>
  );
}
