// Akun demo: lihat saldo, ganti akun, ulangi demo, dan keluar.
"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { CheckIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/modal";
import { useSession } from "@/hooks/use-session";
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "@/lib/demo-accounts";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";

export function AccountSwitcherModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, profile, profileError, signIn, signOut, resetDemo } = useSession();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const close = () => {
    setError(null);
    setConfirmReset(false);
    onClose();
  };
  const run = async (action: string, task: () => Promise<void>) => {
    if (busy) return;
    setError(null);
    setBusy(action);
    try {
      await task();
      close();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Belum berhasil. Coba lagi.");
    } finally {
      setBusy(null);
    }
  };

  const switchTo = (email: string) =>
    run(email, async () => {
      await signIn(email, DEMO_PASSWORD);
      // Rencana yang sedang dibuka milik akun sebelumnya
      if (pathname.startsWith("/trips/")) router.push("/trips");
    });
  const restart = () =>
    run("reset", async () => {
      await resetDemo();
      router.push("/trips");
    });
  const leave = () => run("leave", signOut);

  return (
    <Modal open={open} onClose={close} title={profile?.fullName ?? user?.name ?? "Akun demo"}>
      <p className="text-muted-foreground">Saldo simulasi</p>
      <p className="figures text-3xl font-semibold">{profile ? formatRupiah(profile.balance) : "–"}</p>

      <div className="mt-5 space-y-5">
        {error || profileError ? <Alert tone="danger">{error ?? profileError}</Alert> : null}

        {confirmReset ? (
          <div className="space-y-4 rounded-2xl bg-muted p-5">
            <p>
              Semua rencana di akun ini dihapus, lalu diganti satu rencana contoh yang sudah dibayar. Saldonya juga
              kembali seperti semula.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button disabled={busy !== null} onClick={() => void restart()}>
                {busy === "reset" ? "Mengulang…" : "Ya, ulangi"}
              </Button>
              <Button variant="ghost" disabled={busy !== null} onClick={() => setConfirmReset(false)}>
                Batal
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div role="group" aria-label="Ganti akun demo" className="space-y-2">
              {DEMO_ACCOUNTS.map(({ email, fullName }) => {
                const isCurrent = email === user?.email.toLowerCase();
                return (
                  <button
                    key={email}
                    type="button"
                    disabled={busy !== null || isCurrent}
                    aria-current={isCurrent ? "true" : undefined}
                    onClick={() => void switchTo(email)}
                    className={cn(
                      "flex min-h-12 w-full items-center justify-between gap-3 rounded-lg border px-4 text-left font-medium",
                      isCurrent ? "border-primary bg-secondary" : "hover:border-primary disabled:text-muted-foreground",
                    )}
                  >
                    {busy === email ? "Mengganti akun…" : fullName}
                    {isCurrent ? <CheckIcon size={18} className="text-primary" /> : null}
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" disabled={busy !== null} onClick={() => setConfirmReset(true)}>
                Ulangi demo
              </Button>
              <Button variant="ghost" disabled={busy !== null} onClick={() => void leave()}>
                {busy === "leave" ? "Keluar…" : "Keluar"}
              </Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
