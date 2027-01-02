// Susunan halaman katalog: pita foto, kotak pencarian, hasil, lalu bilah rencana.
import type { ReactNode } from "react";
import { PageBand } from "@/components/layout/page-band";
import { CatalogTabs } from "@/components/search/catalog-tabs";
import { PHOTOS, type Photo } from "@/lib/artwork";
import type { CatalogKind } from "@/lib/catalog-kinds";

const KIND_PHOTO: Record<CatalogKind, Photo> = {
  trains: PHOTOS.bromo,
  flights: PHOTOS.lagoon,
  buses: PHOTOS.waterfall,
  hotels: PHOTOS.lake,
  attractions: PHOTOS.bay,
};

interface CatalogLayoutProps {
  kind: CatalogKind;
  lead: string;
  title: string;
  tabs?: ReactNode;
  back?: { href: string; label: string };
  form: ReactNode;
  bar?: ReactNode;
  children: ReactNode;
}

export function CatalogLayout({ kind, lead, title, tabs, back, form, bar, children }: CatalogLayoutProps) {
  return (
    <div className="flex flex-1 flex-col bg-muted">
      <PageBand photo={KIND_PHOTO[kind]} lead={lead} title={title} back={back} className="pb-36 md:pb-40" />
      <div className="relative mx-auto -mt-24 w-full max-w-312 px-3 sm:px-6">
        <div className="space-y-5 rounded-2xl bg-card p-3.5 shadow-[0_16px_40px_-20px_rgba(28,43,51,0.4)] sm:p-5">
          {tabs ?? <CatalogTabs active={kind} />}
          {form}
        </div>
      </div>
      <main className="mx-auto w-full max-w-312 flex-1 space-y-10 px-3 py-10 sm:px-6">{children}</main>
      {bar}
    </div>
  );
}
