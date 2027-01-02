// Halaman Masuk: pilih akun demo dengan satu klik, atau isi email dan kata sandinya.
"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/input";
import { useSession } from "@/hooks/use-session";
import { PHOTOS } from "@/lib/artwork";
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "@/lib/demo-accounts";
import { safePath } from "@/lib/safe-path";

export function DemoLoginView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signIn } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busyEmail, setBusyEmail] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const enter = async (targetEmail: string, targetPassword: string) => {
    if (busyEmail) return;
    setError(null);
    setBusyEmail(targetEmail);
    try {
      await signIn(targetEmail, targetPassword);
      router.push(safePath(searchParams.get("next")));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Belum bisa masuk. Coba lagi.");
      setBusyEmail(null);
    }
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    void enter(email.trim(), password);
  };

  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <div className="relative m-3 h-48 overflow-hidden rounded-3xl bg-muted md:m-4 md:mr-0 md:h-auto md:flex-1">
        <Image
          src={PHOTOS.islands.src}
          alt="Gugusan pulau karang hijau di laut biru kehijauan"
          fill
          loading="eager"
          sizes="(max-width: 48rem) 100vw, 50vw"
          className="object-cover object-[38%_50%]"
        />
      </div>

      <main className="flex flex-1 flex-col p-6">
        <div className="mx-auto flex w-full max-w-110 flex-1 flex-col">
          <Link href="/" className="flex min-h-11 items-center text-lg font-bold tracking-wide">
            TRAVELWAEEE
          </Link>

          <div className="flex flex-1 flex-col justify-center gap-7 py-6">
            <div>
              <h1 className="text-5xl leading-none tracking-[-0.045em]">Masuk</h1>
              <p className="mt-3 text-muted-foreground">Pilih akun demo. Tidak perlu mendaftar.</p>
            </div>

            {error ? <Alert tone="danger">{error}</Alert> : null}

            <div className="grid grid-cols-2 gap-2.5">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  disabled={busyEmail !== null}
                  onClick={() => void enter(account.email, DEMO_PASSWORD)}
                  className="min-h-16 rounded-lg border px-4 py-2 text-left leading-snug hover:border-primary hover:bg-muted disabled:text-muted-foreground"
                >
                  <span className="block font-semibold">{account.fullName}</span>
                  <span className="block text-[0.9375rem] text-muted-foreground">
                    {busyEmail === account.email ? "Masuk…" : `Keluarga, ${account.family.length} orang`}
                  </span>
                </button>
              ))}
            </div>

            <form onSubmit={submit} className="space-y-4 border-t pt-6">
              <h2 className="text-lg">Atau dengan email</h2>
              <InputField
                id="email"
                label="Email"
                type="email"
                autoComplete="username"
                required
                placeholder={DEMO_ACCOUNTS[0].email}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <InputField
                id="sandi"
                label="Kata sandi"
                type="password"
                autoComplete="current-password"
                required
                hint={`Sandi semua akun demo: ${DEMO_PASSWORD}`}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              <Button type="submit" size="lg" disabled={busyEmail !== null} className="w-full">
                Masuk
              </Button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
