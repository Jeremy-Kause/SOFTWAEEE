// Kepala halaman: nama aplikasi, tiga menu utama, dan akun dengan saldo simulasinya.
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/use-session";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";

const NAV = [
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
    <header className="on-blue h-(--header-height) shrink-0 bg-primary text-primary-foreground">
      {/* z-20: pita foto di bawahnya naik sampai ke balik kepala halaman */}
      <div
        className={cn(
          "relative z-20 mx-auto flex flex-wrap items-center justify-between gap-x-3 px-6 py-4",
          wide ? "max-w-none" : "max-w-312",
        )}
      >
        <Link href="/" className="flex min-h-11 items-center text-lg font-bold tracking-wide">
          TRAVELWAEEE
        </Link>

        <nav aria-label="Navigasi utama" className="flex gap-8 max-md:order-last max-md:basis-full max-md:justify-between max-md:gap-3">
          {NAV.map(({ href, section, label }) => {
            const isActive = pathname.startsWith(section);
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
          <button
            type="button"
            onClick={onOpenAccount}
            aria-label={`Akun ${name}, saldo simulasi ${balance}`}
            className="-mr-3 min-h-11 rounded-lg px-3 text-right leading-tight hover:bg-white/15"
          >
            <span className="block font-semibold">{name.split(" ")[0]}</span>
            <span className="figures block text-sm">Saldo {balance}</span>
          </button>
        ) : (
          <Button asChild variant="inverse" size="sm" className={loading ? "invisible" : undefined}>
            <Link href="/login">Masuk</Link>
          </Button>
        )}
      </div>
    </header>
  );
}
