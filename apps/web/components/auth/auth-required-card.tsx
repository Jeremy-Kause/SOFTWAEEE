// Kartu permintaan login yang dipakai bersama pada halaman yang memerlukan sesi akun demo.
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRightIcon, LockIcon } from "@/components/ui/icons";

interface AuthRequiredCardProps {
  title?: string;
  description?: string;
}

export function AuthRequiredCard({
  title = "Masuk dengan Akun Demo",
  description = "Semua pencarian katalog, rencana perjalanan, dan saldo simulasi terhubung langsung ke sesi akun di server.",
}: AuthRequiredCardProps) {
  return (
    <Card elevated className="mx-auto max-w-lg space-y-4 p-7 text-center">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--hairline-earth)] bg-[var(--earth-wash)] text-[var(--earth-bright)]">
        <LockIcon size={20} />
      </div>
      <div className="space-y-1.5">
        <h1 className="text-lg font-bold text-[var(--ink-1)]">{title}</h1>
        <p className="text-[13px] leading-relaxed text-[var(--ink-3)]">{description}</p>
      </div>
      <div className="pt-1">
        <Link href="/login">
          <Button size="md">
            Buka Halaman Masuk
            <ArrowRightIcon size={14} />
          </Button>
        </Link>
      </div>
    </Card>
  );
}
