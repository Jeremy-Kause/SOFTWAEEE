// Perjalanan saya: draf, yang sudah disetujui, dan yang sudah selesai. Draf dan yang selesai bisa dihapus.
"use client";

import Link from "next/link";
import { useState } from "react";
import { PageBand } from "@/components/layout/page-band";
import { DeletePlanDialog } from "@/components/trip/delete-plan-dialog";
import { TripRow } from "@/components/trip/trip-row";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs } from "@/components/ui/tabs";
import { useSession } from "@/hooks/use-session";
import type { PlanSummary } from "@/lib/api-client";
import { PHOTOS } from "@/lib/artwork";
import { groupTrips, type TripGroup } from "@/lib/trip-groups";

const SECTIONS: { group: TripGroup; title: string; empty: string }[] = [
  { group: "APPROVED", title: "Disetujui", empty: "Belum ada perjalanan yang disetujui." },
  { group: "DRAFT", title: "Draf", empty: "Tidak ada draf yang menunggu persetujuan." },
  { group: "FINISHED", title: "Selesai", empty: "Belum ada perjalanan yang selesai. Perjalanan pindah ke sini sehari setelah pulang." },
];

export function TripListView() {
  const { plans, plansStatus, plansError, refreshPlans } = useSession();
  const [filter, setFilter] = useState<TripGroup | "ALL">("ALL");
  const [deleting, setDeleting] = useState<PlanSummary | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const groups = groupTrips(plans);
  const shown = SECTIONS.filter(({ group }) => (filter === "ALL" ? groups[group].length > 0 : group === filter));

  return (
    <>
      <PageBand photo={PHOTOS.bay} title="Perjalanan saya" className="md:pt-10 md:pb-16" />
      <main className="mx-auto w-full max-w-312 flex-1 space-y-10 px-6 py-12">
        <p role="status" className={notice ? "rounded-xl bg-secondary px-5 py-4" : "sr-only"}>
          {notice}
        </p>
        {plansStatus === "error" ? (
          <Alert tone="danger" title="Perjalanan belum bisa dimuat" className="space-y-3">
            <p>{plansError}</p>
            <Button size="sm" variant="outline" onClick={() => void refreshPlans()}>
              Coba lagi
            </Button>
          </Alert>
        ) : plansStatus !== "ready" && plans.length === 0 ? (
          <div role="status" aria-label="Memuat perjalanan" className="space-y-4">
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </div>
        ) : plans.length === 0 ? (
          <section className="space-y-5">
            <h2 className="title-lg">Belum ada perjalanan</h2>
            <div className="flex flex-wrap gap-2.5">
              <Button asChild>
                <Link href="/plan/new">Susun dengan AI</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/search/trains">Pilih sendiri</Link>
              </Button>
            </div>
          </section>
        ) : (
          <>
            <Tabs
              ariaLabel="Tampilkan perjalanan"
              value={filter}
              onChange={setFilter}
              options={[
                { value: "ALL", label: "Semua" },
                ...SECTIONS.map(({ group, title }) => ({ value: group, label: title })),
              ]}
              className="max-w-xl max-sm:[&>button]:px-1"
            />
            {shown.map(({ group, title, empty }) => (
              <section key={group} aria-labelledby={`judul-${group}`} className="space-y-5">
                <h2 id={`judul-${group}`} className="title-lg">
                  {title}
                  {groups[group].length ? (
                    <span className="ml-3 font-normal text-muted-foreground">{groups[group].length}</span>
                  ) : null}
                </h2>
                {groups[group].length ? (
                  <ul className="space-y-4">
                    {groups[group].map((plan) => (
                      <li key={plan.id}>
                        <TripRow plan={plan} onDelete={() => setDeleting(plan)} />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="rounded-xl bg-muted p-5">{empty}</p>
                )}
              </section>
            ))}
          </>
        )}
      </main>

      <DeletePlanDialog
        plan={deleting}
        onClose={() => setDeleting(null)}
        onDeleted={async (plan) => {
          await refreshPlans();
          setDeleting(null);
          setNotice(`${plan.title} sudah dihapus.`);
        }}
      />
    </>
  );
}
