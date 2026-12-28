// Halaman Masuk Akun Demo terhubung langsung ke Better Auth (/api/auth/sign-in/email) dan profil backend.
"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRightIcon, LockIcon, OrbitShieldIcon } from "@/components/ui/icons";
import { InputField } from "@/components/ui/input";
import { useSession } from "@/hooks/use-session";
import { ARTWORK } from "@/lib/artwork";
import { DEMO_ACCOUNTS, DEMO_PASSWORD, DEMO_PIN } from "@/lib/demo-accounts";

export function DemoLoginView() {
  const router = useRouter();
  const { user, signIn } = useSession();
  const [selectedEmail, setSelectedEmail] = useState(user?.email ?? DEMO_ACCOUNTS[0].email);
  const [email, setEmail] = useState(user?.email ?? DEMO_ACCOUNTS[0].email);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [submittingEmail, setSubmittingEmail] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const performLogin = async (targetEmail: string, targetPassword: string) => {
    if (submittingEmail) return;
    setError(null);
    setSubmittingEmail(targetEmail);
    try {
      await signIn(targetEmail, targetPassword);
      router.push("/");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal masuk ke akun demo.");
      setSubmittingEmail(null);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void performLogin(email.trim(), password);
  };

  return (
    <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-12 lg:items-stretch">
      <div className="surface-focal relative flex flex-col justify-between overflow-hidden rounded-2xl p-6 lg:col-span-5">
        <div className="absolute inset-0">
          <Image
            src={ARTWORK.earthrise}
            alt="Permukaan bulan dan sabit bumi"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 420px"
            className="object-cover object-[86%_center] opacity-75"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#07080b] via-[#07080b]/60 to-transparent"
          />
        </div>

        <div className="relative flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--hairline-earth)] bg-[rgba(7,8,11,0.75)] text-[var(--earth-bright)]">
            <OrbitShieldIcon size={17} />
          </span>
          <span className="text-[13px] font-bold tracking-[0.1em] text-[var(--ink-1)]">TRAVELWAEEE</span>
        </div>

        <div className="relative mt-28 space-y-2 lg:mt-0">
          <h1 className="text-2xl font-bold leading-snug text-[var(--ink-1)]">
            Satu rencana terhubung, dijaga sampai pulang.
          </h1>
          <p className="text-[13px] text-[var(--ink-2)]">
            Masuk dengan salah satu akun demo resmi (PIN persetujuan: {DEMO_PIN}).
          </p>
        </div>
      </div>

      <div className="space-y-5 lg:col-span-7">
        <Card className="overflow-hidden">
          <div className="border-b border-[var(--hairline)] px-5 py-4">
            <h2 className="text-[15px] font-semibold text-[var(--ink-1)]">Akun Demo Keluarga</h2>
          </div>

          <div className="divide-y divide-[var(--hairline)]">
            {DEMO_ACCOUNTS.map((demo) => {
              const selected = selectedEmail.toLowerCase() === demo.email.toLowerCase();
              const isActiveSession = user?.email.toLowerCase() === demo.email.toLowerCase();
              const isBusy = submittingEmail === demo.email;

              return (
                <div
                  key={demo.email}
                  className={`flex flex-col gap-3 px-5 py-3.5 transition-colors sm:flex-row sm:items-center sm:justify-between ${
                    selected ? "bg-[var(--crater)]" : "hover:bg-[var(--basalt)]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedEmail(demo.email);
                      setEmail(demo.email);
                      setPassword(DEMO_PASSWORD);
                      setError(null);
                    }}
                    className="min-w-0 flex-1 cursor-pointer space-y-0.5 text-left"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-[14px] font-semibold text-[var(--ink-1)]">{demo.fullName}</span>
                      {isActiveSession ? <Badge tone="safe">Aktif</Badge> : null}
                    </div>
                    <p className="font-mono text-[11px] text-[var(--ink-3)]">
                      {demo.email} · {demo.family.length} orang
                    </p>
                  </button>

                  <div className="flex shrink-0 items-center justify-end gap-3">
                    <Button
                      size="sm"
                      variant={selected ? "primary" : "secondary"}
                      disabled={submittingEmail !== null}
                      onClick={() => void performLogin(demo.email, DEMO_PASSWORD)}
                    >
                      {isBusy ? "Masuk…" : "Masuk"}
                      <ArrowRightIcon size={13} />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="p-5">
          {error ? (
            <div className="mb-3">
              <Alert tone="danger">{error}</Alert>
            </div>
          ) : null}
          <form onSubmit={handleManualSubmit} className="grid gap-3 sm:grid-cols-2 sm:items-end">
            <InputField
              id="login-email"
              label="Email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={submittingEmail !== null}
              required
            />
            <InputField
              id="login-password"
              label="Kata Sandi"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={submittingEmail !== null}
              required
            />
            <div className="flex items-center justify-between gap-3 sm:col-span-2">
              <span className="font-mono text-[11px] text-[var(--ink-3)]">Sandi demo: {DEMO_PASSWORD}</span>
              <Button type="submit" size="md" disabled={submittingEmail !== null}>
                <LockIcon size={14} />
                {submittingEmail ? "Memverifikasi…" : "Masuk"}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
