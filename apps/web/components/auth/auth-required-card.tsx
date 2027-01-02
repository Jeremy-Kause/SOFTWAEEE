// Ajakan masuk, tampil sebentar sebelum halaman yang butuh akun dialihkan ke halaman Masuk.
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function AuthRequiredCard() {
  return (
    <div className="mx-auto w-full max-w-312 space-y-5 px-6 py-14">
      <h1 className="title-lg">Masuk dulu</h1>
      <p className="text-lg">Halaman ini menyimpan rencana ke akun Anda.</p>
      <Button asChild>
        <Link href="/login">Masuk</Link>
      </Button>
    </div>
  );
}
