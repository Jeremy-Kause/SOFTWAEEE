// Menu lima jenis katalog di atas isian pencarian.
import Link from "next/link";
import { KindIcon } from "@/components/search/kind-icon";
import { CATALOG_KINDS, KIND_LABEL, type CatalogKind } from "@/lib/catalog-kinds";
import { cn } from "@/lib/utils";

interface CatalogTabsProps {
  active: CatalogKind;
  kinds?: readonly CatalogKind[];
  query?: string; // mis. "?replaceFor=..." saat mencari pengganti
}

export function CatalogTabs({ active, kinds = CATALOG_KINDS, query = "" }: CatalogTabsProps) {
  return (
    <nav
      aria-label="Jenis katalog"
      className="grid gap-2"
      style={{ gridTemplateColumns: `repeat(${kinds.length}, minmax(0, 1fr))` }}
    >
      {kinds.map((kind) => (
        <Link
          key={kind}
          href={`/search/${kind}${query}`}
          aria-current={kind === active ? "page" : undefined}
          className={cn(
            "flex min-h-13 items-center justify-center gap-2.5 rounded-lg font-semibold max-sm:min-h-16 max-sm:flex-col max-sm:gap-1 max-sm:text-sm",
            kind === active ? "bg-primary text-primary-foreground" : "bg-muted hover:ring-2 hover:ring-primary hover:ring-inset",
          )}
        >
          <KindIcon kind={kind} size={24} className={kind === active ? undefined : "text-primary"} />
          {KIND_LABEL[kind]}
        </Link>
      ))}
    </nav>
  );
}
