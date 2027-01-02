// Halaman saat satu rencana sedang dimuat, tidak bisa dibuka, atau tidak butuh tindakan.
import Link from "next/link";
import type { ReactNode } from "react";
import { PageBand } from "@/components/layout/page-band";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PHOTOS } from "@/lib/artwork";

interface PlanStatusPageProps {
  title: string;
  message: string;
  action?: { href: string; label: string };
  children?: ReactNode;
}

export function PlanStatusPage({ title, message, action, children }: PlanStatusPageProps) {
  const { href, label } = action ?? { href: "/trips", label: "Perjalanan saya" };
  return (
    <>
      <PageBand photo={PHOTOS.bromo} title={title} className="md:pt-10 md:pb-16" />
      <main className="mx-auto w-full max-w-312 flex-1 space-y-5 px-6 py-12">
        <p className="text-lg">{message}</p>
        <div className="flex flex-wrap gap-2.5">
          <Button asChild>
            <Link href={href}>{label}</Link>
          </Button>
          {children}
        </div>
      </main>
    </>
  );
}

export function PlanLoading() {
  return (
    <div role="status" aria-label="Memuat rencana" className="mx-auto w-full max-w-312 space-y-4 px-6 py-10">
      <Skeleton className="h-16 max-w-md" />
      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Skeleton className="h-96" />
        <Skeleton className="h-96" />
      </div>
    </div>
  );
}
