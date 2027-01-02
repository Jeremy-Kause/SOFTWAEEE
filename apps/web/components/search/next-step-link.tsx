// Ajakan ke langkah berikutnya setelah satu jenis pesanan dipilih.
import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/icons";

export function NextStepLink({ href, children }: { href: string; children: string }) {
  return (
    <Link
      href={href}
      className="title-md flex min-h-20 items-center justify-between gap-4 rounded-2xl bg-primary px-6 py-4 font-semibold text-primary-foreground hover:bg-foreground"
    >
      {children}
      <ArrowRightIcon size={26} />
    </Link>
  );
}
