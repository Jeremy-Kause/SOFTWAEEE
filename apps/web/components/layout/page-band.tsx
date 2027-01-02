// Pita biru berfoto di atas tiap halaman, menyatu dengan kepala halaman.
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeftIcon } from "@/components/ui/icons";
import type { Photo } from "@/lib/artwork";
import { cn } from "@/lib/utils";

interface PageBandProps {
  photo: Photo;
  title: ReactNode;
  lead?: string; // kata pembuka di atas judul, mis. "Kereta ke"
  subtitle?: ReactNode;
  back?: { href: string; label: string };
  className?: string;
}

export function PageBand({ photo, title, lead, subtitle, back, className }: PageBandProps) {
  return (
    <div className="on-blue relative -mt-(--header-height) overflow-hidden bg-primary pt-(--header-height) text-primary-foreground max-md:pb-16">
      <div className="band-photo" aria-hidden="true">
        <Image
          src={photo.src}
          alt=""
          fill
          loading="eager"
          fetchPriority="high"
          sizes="(max-width: 48rem) 100vw, 66vw"
          className="object-cover"
          style={{ objectPosition: photo.position }}
        />
      </div>
      <div className={cn("relative mx-auto max-w-312 px-6 pt-5 pb-14", className)}>
        {back ? (
          <Link href={back.href} className="mb-2 inline-flex min-h-11 items-center gap-2 font-medium hover:underline">
            <ArrowLeftIcon size={20} />
            {back.label}
          </Link>
        ) : null}
        <h1 tabIndex={-1} className="title-xl outline-none">
          {lead ? <span className="mb-1 block text-2xl font-medium tracking-tight">{lead} </span> : null}
          {title}
        </h1>
        {subtitle ? <p className="mt-3 text-lg">{subtitle}</p> : null}
      </div>
    </div>
  );
}
