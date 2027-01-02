// Satu rencana di Perjalanan saya: rute, tanggal, status, total, dan tindakan yang cocok dengan statusnya.
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TrashIcon } from "@/components/ui/icons";
import type { PlanSummary } from "@/lib/api-client";
import { formatDateRange, formatRupiah, type BadgeTone } from "@/lib/format";
import { canDelete } from "@/lib/trip-groups";

interface Action {
  label: string;
  href: string;
}

// Tindakan utama lebih dulu
function actionsFor({ id, status, isFinished }: PlanSummary): [Action, Action] {
  const open = { label: "Lihat", href: `/trips/${id}` };
  if (status === "DRAFT") {
    return [
      { label: "Setujui", href: `/trips/${id}/confirm` },
      { label: "Ubah", href: `/plan/new?plan=${id}` },
    ];
  }
  if (status === "DISRUPTED" && !isFinished) return [{ label: "Perbaiki", href: `/trips/${id}/repair` }, open];
  return [open, { label: "Tiket", href: `/trips/${id}/tickets` }];
}

function statusOf({ status, isFinished }: PlanSummary): { label: string; tone: BadgeTone } {
  if (status === "DRAFT") return { label: "Draf", tone: "warn" };
  if (isFinished) return { label: "Selesai", tone: "neutral" };
  return status === "DISRUPTED" ? { label: "Ada gangguan", tone: "danger" } : { label: "Disetujui", tone: "info" };
}

export function TripRow({ plan, onDelete }: { plan: PlanSummary; onDelete: () => void }) {
  const [main, other] = actionsFor(plan);
  const [route] = plan.title.split(",");
  const status = statusOf(plan);
  return (
    <Card tone="outline" className="flex flex-wrap items-center gap-x-10 gap-y-5 p-6 sm:p-7">
      <div className="min-w-0 flex-[1_1_16rem]">
        <Badge tone={status.tone}>{status.label}</Badge>
        <h3 className="mt-2 text-[1.75rem] leading-tight tracking-[-0.03em]">{route}</h3>
        <p className="mt-1 text-muted-foreground">{formatDateRange(plan.startDate, plan.endDate)}</p>
      </div>
      <p className="figures text-[1.625rem] font-semibold">{formatRupiah(plan.total)}</p>
      <div className="flex gap-2.5 max-sm:w-full">
        <Button asChild className="max-sm:flex-1">
          <Link href={main.href} aria-label={`${main.label} ${plan.title}`}>
            {main.label}
          </Link>
        </Button>
        <Button asChild variant="outline" className="max-sm:flex-1">
          <Link href={other.href} aria-label={`${other.label} ${plan.title}`}>
            {other.label}
          </Link>
        </Button>
        {canDelete(plan) ? (
          <Button variant="danger" aria-label={`Hapus ${plan.title}`} onClick={onDelete} className="w-12 px-0">
            <TrashIcon size={20} />
          </Button>
        ) : null}
      </div>
    </Card>
  );
}
