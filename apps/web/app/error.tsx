// Halaman saat tampilan gagal, dengan tombol untuk mencoba lagi.
"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="mx-auto w-full max-w-312 flex-1 space-y-5 px-6 py-14">
      <h1 className="title-lg">Halaman ini gagal ditampilkan</h1>
      <p className="text-lg">Rencana dan saldo Anda tidak berubah. Coba muat lagi.</p>
      <Button onClick={retry}>Coba lagi</Button>
    </main>
  );
}
