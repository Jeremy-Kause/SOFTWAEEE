// Halaman untuk alamat yang tidak ada.
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-312 flex-1 space-y-5 px-6 py-14">
      <h1 className="title-lg">Halaman tidak ditemukan</h1>
      <p className="text-lg">Alamatnya mungkin salah atau sudah berubah.</p>
      <div className="flex flex-wrap gap-2.5">
        <Button asChild>
          <Link href="/">Ke beranda</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/trips">Perjalanan saya</Link>
        </Button>
      </div>
    </main>
  );
}
