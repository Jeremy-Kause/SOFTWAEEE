// Shell aplikasi bersih dengan sesi Better Auth nyata, saldo dari GET /api/me, dan navigasi adaptif.
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CompassIcon,
  HomeIcon,
  LogOutIcon,
  OrbitShieldIcon,
  RefreshIcon,
  SearchIcon,
  SparklesIcon,
  UsersIcon,
  WalletIcon,
} from "@/components/ui/icons";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/hooks/use-session";
import { isApiClientError } from "@/lib/api-client";
import { DEMO_ACCOUNTS, DEMO_PASSWORD, DEMO_PIN } from "@/lib/demo-accounts";
import { formatRupiah } from "@/lib/format";

const NAV_ITEMS = [
  { href: "/", label: "Beranda", shortLabel: "Beranda", icon: HomeIcon },
  { href: "/plan/new", label: "Buat Rencana", shortLabel: "Rencana", icon: SparklesIcon },
  { href: "/trips", label: "Perjalanan Saya", shortLabel: "Perjalanan", icon: CompassIcon },
  { href: "/search", label: "Cari & Pesan", shortLabel: "Cari", icon: SearchIcon },
];

function pageHeading(pathname: string): string {
  if (pathname === "/") return "Beranda";
  if (pathname.startsWith("/plan/new")) return "Buat Rencana";
  if (pathname.includes("/repair")) return "Perbaikan Rencana";
  if (pathname.includes("/confirm")) return "Konfirmasi";
  if (pathname.startsWith("/trips/")) return "Detail Perjalanan";
  if (pathname.startsWith("/trips")) return "Perjalanan Saya";
  if (pathname.startsWith("/search")) return "Cari & Pesan";
  if (pathname.startsWith("/login")) return "Akun Demo";
  return "TRAVELWAEEE";
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { loading, user, profile, plans, signIn, signOut, resetDemo } = useSession();
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [toast, setToast] = useState<{ tone: "safe" | "danger"; message: string } | null>(null);

  const disruptedCount = plans.filter((p) => p.status === "DISRUPTED").length;
  const activeCount = plans.filter((p) => p.status === "ACTIVE").length;
  const displayName = profile?.fullName ?? user?.name ?? "";

  const showToast = (tone: "safe" | "danger", message: string) => {
    setToast({ tone, message });
    window.setTimeout(() => setToast(null), 4000);
  };

  const isNavActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleSwitchDemo = async (email: string) => {
    if (busyAction) return;
    setModalError(null);
    setBusyAction(email);
    try {
      await signIn(email, DEMO_PASSWORD);
      setAccountModalOpen(false);
      showToast("safe", "Berhasil berganti akun demo.");
      router.refresh();
    } catch (err: unknown) {
      setModalError(err instanceof Error ? err.message : "Gagal berganti akun demo.");
    } finally {
      setBusyAction(null);
    }
  };

  const handleReset = async () => {
    if (busyAction) return;
    setModalError(null);
    setBusyAction("reset");
    try {
      const ref = await resetDemo();
      setAccountModalOpen(false);
      showToast("safe", "Simulasi berhasil diulang ke kondisi awal.");
      if (ref.planId && pathname.startsWith("/trips/")) {
        router.push(`/trips/${ref.planId}`);
      }
    } catch (err: unknown) {
      const message = isApiClientError(err) ? err.message : "Gagal mengulang simulasi demo.";
      setModalError(message);
      showToast("danger", message);
    } finally {
      setBusyAction(null);
    }
  };

  const handleLogout = async () => {
    if (busyAction) return;
    setBusyAction("logout");
    try {
      await signOut();
      setAccountModalOpen(false);
      router.push("/login");
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="flex min-h-dvh w-full max-w-full overflow-x-clip bg-[var(--void)] text-[var(--ink-1)]">
      {/* Sidebar Desktop 228px */}
      <aside className="sticky top-0 hidden h-dvh w-[228px] shrink-0 flex-col justify-between border-r border-[var(--hairline)] bg-[var(--void)] px-3.5 py-5 lg:flex">
        <div className="space-y-7">
          <Link href="/" className="flex items-center gap-2.5 px-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-[var(--hairline-earth)] bg-[var(--earth-wash)] text-[var(--earth-bright)] shadow-[inset_0_1px_0_rgba(152,200,255,0.22)]">
              <OrbitShieldIcon size={17} />
            </span>
            <span className="text-[13px] font-bold tracking-[0.1em] text-[var(--ink-1)]">TRAVELWAEEE</span>
          </Link>

          <nav aria-label="Navigasi desktop" className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative flex h-10 items-center justify-between rounded-[10px] px-3 text-[13px] font-medium transition-[background-color,color,box-shadow] duration-150 ${
                    active
                      ? "btn-secondary-depth text-[var(--ink-1)]"
                      : "text-[var(--ink-2)] hover:bg-[rgba(255,255,255,0.035)] hover:text-[var(--ink-1)]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {active ? (
                      <span
                        aria-hidden="true"
                        className="absolute top-2.5 bottom-2.5 left-0 w-[2.5px] rounded-r-full bg-[var(--earth)]"
                      />
                    ) : null}
                    <Icon size={16} className={active ? "text-[var(--earth-bright)]" : "text-[var(--ink-3)]"} />
                    <span>{item.label}</span>
                  </span>
                  {item.href === "/trips" && disruptedCount > 0 ? (
                    <span className="tabular rounded-md bg-[var(--danger-wash)] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--danger-ink)]">
                      {disruptedCount}
                    </span>
                  ) : item.href === "/trips" && activeCount > 0 ? (
                    <span className="tabular font-mono text-[11px] text-[var(--ink-3)]">{activeCount}</span>
                  ) : null}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Dok akun demo & saldo dari backend */}
        <div className="space-y-2.5 border-t border-[var(--hairline)] pt-4">
          {loading ? (
            <Skeleton className="h-14 w-full rounded-xl" />
          ) : user ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setModalError(null);
                  setAccountModalOpen(true);
                }}
                className="surface-card flex w-full cursor-pointer items-center gap-2.5 rounded-xl p-2.5 text-left transition-colors hover:border-[var(--hairline-strong)]"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--earth-wash)] font-mono text-xs font-semibold text-[var(--earth-bright)]">
                  {(displayName || user.email).charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1 leading-tight">
                  <p className="truncate text-[12px] font-semibold text-[var(--ink-1)]">{displayName || user.email}</p>
                  <p className="tabular mt-0.5 font-mono text-[11px] text-[var(--earth-bright)]">
                    {profile ? formatRupiah(profile.balance) : "Memuat saldo…"}
                  </p>
                </div>
              </button>

              <div className="flex items-center justify-between px-1 text-[11px] text-[var(--ink-3)]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--earth)]" aria-hidden="true" />
                  Simulasi
                </span>
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => void handleReset()}
                  className="inline-flex cursor-pointer items-center gap-1 font-medium text-[var(--ink-2)] hover:text-[var(--ink-1)] disabled:opacity-50"
                >
                  <RefreshIcon size={11} />
                  {busyAction === "reset" ? "Mengulang…" : "Ulang"}
                </button>
              </div>
            </>
          ) : (
            <Link href="/login" className="block">
              <Button fullWidth size="sm">
                Masuk Demo
              </Button>
            </Link>
          )}
        </div>
      </aside>

      {/* Area kerja utama */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[54px] w-full items-center justify-between gap-2 border-b border-[var(--hairline)] bg-[rgba(7,8,11,0.86)] px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2">
            <Link href="/" className="flex min-w-0 items-center gap-2 lg:hidden">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--hairline-earth)] bg-[var(--earth-wash)] text-[var(--earth-bright)]">
                <OrbitShieldIcon size={15} />
              </span>
              <span className="truncate text-[12px] font-bold tracking-[0.09em] text-[var(--ink-1)]">TRAVELWAEEE</span>
            </Link>
            <span className="hidden text-[13px] font-semibold text-[var(--ink-1)] lg:inline">
              {pageHeading(pathname)}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-[var(--hairline)] bg-[var(--basalt)] px-2.5 py-1 text-[11px] text-[var(--ink-3)] lg:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--earth)]" aria-hidden="true" />
              Data &amp; pembayaran simulasi
            </span>

            {loading ? (
              <Skeleton className="h-8 w-24 rounded-lg lg:hidden" />
            ) : user ? (
              <button
                type="button"
                onClick={() => {
                  setModalError(null);
                  setAccountModalOpen(true);
                }}
                className="btn-secondary-depth tabular flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 font-mono text-[11px] font-medium text-[var(--earth-bright)] lg:hidden"
              >
                <WalletIcon size={12} />
                <span>{profile ? formatRupiah(profile.balance) : "Akun"}</span>
              </button>
            ) : (
              <Link href="/login" className="lg:hidden">
                <Button size="sm">Masuk</Button>
              </Link>
            )}
          </div>
        </header>

        {toast ? (
          <div
            role="status"
            className={`border-b px-4 py-2 text-center text-[12px] font-medium ${
              toast.tone === "danger"
                ? "border-[var(--danger-line)] bg-[var(--danger-wash)] text-[var(--danger-ink)]"
                : "border-[var(--safe-line)] bg-[var(--safe-wash)] text-[var(--safe-ink)]"
            }`}
          >
            {toast.message}
          </div>
        ) : null}

        <main className="mx-auto w-full max-w-[1180px] flex-1 px-4 pt-5 pb-24 sm:px-6 sm:pt-7 lg:px-8 lg:pb-12">
          {children}
        </main>
      </div>

      {/* Navigasi bawah mobile */}
      <nav
        aria-label="Navigasi bawah mobile"
        className="safe-bottom fixed right-0 bottom-0 left-0 z-40 border-t border-[var(--hairline-mid)] bg-[rgba(13,15,19,0.94)] shadow-[0_-8px_24px_rgba(0,0,0,0.65)] backdrop-blur-md lg:hidden"
      >
        <div className="grid grid-cols-4 gap-1 px-2 pt-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 text-[11px] font-medium transition-colors duration-150 ${
                  active ? "text-[var(--earth-bright)]" : "text-[var(--ink-3)]"
                }`}
              >
                <span
                  className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
                    active ? "bg-[var(--earth-wash)] shadow-[inset_0_1px_0_rgba(152,200,255,0.2)]" : ""
                  }`}
                >
                  <Icon size={18} />
                </span>
                <span>{item.shortLabel}</span>
                {item.href === "/trips" && disruptedCount > 0 ? (
                  <span
                    aria-label={`${disruptedCount} gangguan aktif`}
                    className="absolute top-1.5 right-5 h-2 w-2 rounded-full bg-[var(--danger-ink)] ring-2 ring-[var(--basalt)]"
                  />
                ) : null}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Modal akun demo */}
      <Modal
        open={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        title="Akun Demo"
        description={`Ganti akun sesi aktif (PIN persetujuan: ${DEMO_PIN}).`}
      >
        <div className="space-y-4">
          {modalError ? <Alert tone="danger">{modalError}</Alert> : null}

          {user ? (
            <div className="surface-inset rounded-xl p-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-[var(--ink-1)]">{displayName || user.email}</p>
                  <p className="font-mono text-[11px] text-[var(--ink-3)]">{user.email}</p>
                </div>
                <Badge tone="earth">Aktif</Badge>
              </div>
              <div className="mt-3 flex items-baseline justify-between border-t border-[var(--hairline)] pt-3">
                <span className="text-xs text-[var(--ink-3)]">Saldo Simulasi</span>
                <span className="tabular font-mono text-base font-semibold text-[var(--ink-1)]">
                  {profile ? formatRupiah(profile.balance) : "–"}
                </span>
              </div>
            </div>
          ) : null}

          <div className="space-y-1.5">
            {DEMO_ACCOUNTS.map((demo) => {
              const current = demo.email.toLowerCase() === user?.email.toLowerCase();
              const switching = busyAction === demo.email;
              return (
                <button
                  key={demo.email}
                  type="button"
                  disabled={busyAction !== null || current}
                  onClick={() => void handleSwitchDemo(demo.email)}
                  className={`flex h-12 w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 text-left transition-colors disabled:opacity-65 ${
                    current
                      ? "border-[var(--hairline-earth)] bg-[var(--earth-wash)]"
                      : "border-[var(--hairline)] bg-[var(--inset)] hover:border-[var(--hairline-mid)]"
                  }`}
                >
                  <div className="min-w-0 leading-tight">
                    <p className="truncate text-[13px] font-medium text-[var(--ink-1)]">
                      {switching ? `Masuk ke ${demo.fullName}…` : demo.fullName}
                    </p>
                    <p className="truncate font-mono text-[11px] text-[var(--ink-3)]">{demo.email}</p>
                  </div>
                  <UsersIcon size={15} className="text-[var(--ink-3)]" />
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-[var(--hairline)] pt-4">
            <Button variant="soft" disabled={busyAction !== null} onClick={() => void handleReset()}>
              <RefreshIcon size={14} />
              {busyAction === "reset" ? "Mengulang…" : "Ulang Demo"}
            </Button>
            <Button variant="outline" disabled={busyAction !== null} onClick={() => void handleLogout()}>
              <LogOutIcon size={14} />
              {busyAction === "logout" ? "Keluar…" : "Keluar"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
