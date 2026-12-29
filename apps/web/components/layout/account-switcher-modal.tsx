// Modal ganti akun demo, tampilkan saldo dari GET /api/me, ulang simulasi, dan keluar sesi.
"use client";

import type { Me } from "@buywaee/contracts";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LogOutIcon, RefreshIcon, UsersIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/modal";
import type { AuthSessionUser } from "@/lib/auth-client";
import { DEMO_ACCOUNTS, DEMO_PIN } from "@/lib/demo-accounts";
import { formatRupiah } from "@/lib/format";

interface AccountSwitcherModalProps {
  open: boolean;
  onClose: () => void;
  user: AuthSessionUser | null;
  profile: Me | null;
  profileError: string | null;
  modalError: string | null;
  busyAction: string | null;
  onSwitchAccount: (email: string) => void;
  onResetDemo: () => void;
  onLogout: () => void;
  onRetryProfile: () => void;
}

export function AccountSwitcherModal({
  open,
  onClose,
  user,
  profile,
  profileError,
  modalError,
  busyAction,
  onSwitchAccount,
  onResetDemo,
  onLogout,
  onRetryProfile,
}: AccountSwitcherModalProps) {
  const displayName = profile?.fullName ?? user?.name ?? user?.email ?? "";

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Akun Demo"
      description={`Ganti akun sesi aktif (PIN persetujuan: ${DEMO_PIN}).`}
    >
      <div className="space-y-4">
        {modalError ? <Alert tone="danger">{modalError}</Alert> : null}
        {profileError ? (
          <Alert tone="warn" title="Saldo Belum Termuat">
            {profileError}
            <div className="mt-2">
              <Button size="sm" variant="secondary" onClick={onRetryProfile}>
                <RefreshIcon size={12} />
                Muat Ulang Saldo
              </Button>
            </div>
          </Alert>
        ) : null}

        {user ? (
          <div className="surface-inset rounded-xl p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[var(--ink-1)]">{displayName}</p>
                <p className="truncate font-mono text-[11px] text-[var(--ink-3)]">{user.email}</p>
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
                onClick={() => onSwitchAccount(demo.email)}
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
          <Button variant="soft" disabled={busyAction !== null} onClick={onResetDemo}>
            <RefreshIcon size={14} />
            {busyAction === "reset" ? "Mengulang…" : "Ulang Demo"}
          </Button>
          <Button variant="outline" disabled={busyAction !== null} onClick={onLogout}>
            <LogOutIcon size={14} />
            {busyAction === "logout" ? "Keluar…" : "Keluar"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
