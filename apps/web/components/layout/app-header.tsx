// Kepala halaman yang selalu menempel di atas: nama aplikasi, menu utama, saldo simulasi, dan akun.
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/use-session";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", section: "/", label: "Beranda" },
  { href: "/plan/new", section: "/plan", label: "Asisten AI" },
  { href: "/search/trains", section: "/search", label: "Katalog" },
  { href: "/trips", section: "/trips", label: "Perjalanan saya" },
];

interface AppHeaderProps {
  wide: boolean; // halaman kerja memakai seluruh lebar layar
  onOpenAccount: () => void;
}

export function AppHeader({ wide, onOpenAccount }: AppHeaderProps) {
  const pathname = usePathname();
  const { loading, user, profile, profileError } = useSession();
  const name = profile?.fullName ?? user?.name ?? "";
  const balance = profile ? formatRupiah(profile.balance) : profileError ? "gagal dimuat" : "memuat";

  return (
    <header className="on-blue sticky top-0 z-40 h-(--header-height) shrink-0 bg-primary text-primary-foreground print:static">
      <div
        className={cn(
          "mx-auto flex flex-wrap items-center justify-between gap-x-3 px-6 py-3.5 md:py-4",
          wide ? "max-w-none" : "max-w-312",
        )}
      >
        <Link href="/" className="flex min-h-11 items-center text-lg font-bold tracking-wide">
          TRAVELWAEEE
        </Link>

        <nav aria-label="Navigasi utama" className="flex gap-5 max-md:order-last max-md:basis-full max-md:justify-between max-md:gap-2 max-md:text-[0.9375rem] lg:gap-8">
          {NAV.map(({ href, section, label }) => {
            const isActive = section === "/" ? pathname === "/" : pathname.startsWith(section);
            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center border-b-2 font-medium hover:border-current",
                  isActive ? "border-current" : "border-transparent",
                )}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        {user ? (
          <div className="flex items-center gap-2 lg:gap-3">
            <p className="flex min-h-11 flex-col justify-center rounded-lg bg-black/15 px-3 leading-tight">
              <span className="text-sm">Saldo</span>
              <span className="figures text-[0.9375rem] font-semibold">{balance}</span>
            </p>
            <button
              type="button"
              onClick={onOpenAccount}
              aria-label={`Akun ${name}`}
              className="flex min-h-11 items-center gap-2 rounded-lg font-semibold hover:bg-white/15 lg:pr-3"
            >
              <span aria-hidden="true" className="flex size-11 items-center justify-center rounded-full bg-background text-primary">
                {name.charAt(0)}
              </span>
              <span className="max-lg:hidden">{name.split(" ")[0]}</span>
            </button>
          </div>
        ) : (
          <Button asChild variant="inverse" size="sm" className={loading ? "invisible" : undefined}>
            <Link href="/login">Masuk</Link>
          </Button>
        )}
      </div>
    </header>
  );
}
