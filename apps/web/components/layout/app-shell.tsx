// Kerangka semua halaman: penjaga login, kepala halaman, pemberitahuan gangguan, dan modal akun.
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AuthRequiredCard } from "@/components/auth/auth-required-card";
import { AccountSwitcherModal } from "@/components/layout/account-switcher-modal";
import { AppHeader } from "@/components/layout/app-header";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/hooks/use-session";
import { cn } from "@/lib/utils";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { loading, user, plans } = useSession();
  const [accountOpen, setAccountOpen] = useState(false);

  const isLocked = !user && pathname !== "/" && pathname !== "/login";
  const mustSignIn = isLocked && !loading;
  // Percakapan dan hasilnya berdampingan setinggi layar, jadi tanpa kaki halaman
  const isWorkspace = pathname === "/plan/new" || pathname.endsWith("/repair");
  const isWide = pathname.endsWith("/repair");
  const disrupted = plans.find(({ status, isFinished }) => status === "DISRUPTED" && !isFinished);

  useEffect(() => {
    if (mustSignIn) router.replace(`/login?next=${encodeURIComponent(pathname + window.location.search)}`);
  }, [mustSignIn, pathname, router]);

  if (pathname === "/login") return children;

  return (
    <div className={cn("flex min-h-dvh flex-col", isWorkspace && "lg:h-dvh")}>
      <a
        href="#isi"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-3 focus:rounded-lg focus:bg-background focus:px-4 focus:py-3 focus:font-semibold"
      >
        Langsung ke isi
      </a>

      {disrupted && !pathname.startsWith(`/trips/${disrupted.id}`) ? (
        <div role="status" className="bg-danger-soft">
          <p className={cn("mx-auto flex flex-wrap items-center gap-x-3 px-6 py-1", isWide ? "max-w-none" : "max-w-312")}>
            Ada gangguan di perjalanan {disrupted.title}.
            <Link
              href={`/trips/${disrupted.id}/repair`}
              className="inline-flex min-h-11 items-center font-semibold text-destructive underline underline-offset-4"
            >
              Lihat pilihan pengganti
            </Link>
          </p>
        </div>
      ) : null}

      <AppHeader wide={isWide} onOpenAccount={() => setAccountOpen(true)} />

      <div id="isi" className="flex min-h-0 flex-1 flex-col">
        {mustSignIn ? (
          <AuthRequiredCard />
        ) : isLocked ? (
          <div role="status" aria-label="Memuat" className="mx-auto w-full max-w-312 space-y-4 px-6 py-10">
            <Skeleton className="h-16 max-w-md" />
            <Skeleton className="h-72" />
          </div>
        ) : (
          children
        )}
      </div>

      {isWorkspace ? null : (
        <footer className="mx-auto w-full max-w-312 px-6 py-6 text-[0.9375rem] text-muted-foreground">
          Data dan pembayaran simulasi. Nama tempat dari Wikipedia dan Wikivoyage.
        </footer>
      )}

      <AccountSwitcherModal open={accountOpen} onClose={() => setAccountOpen(false)} />
    </div>
  );
}
