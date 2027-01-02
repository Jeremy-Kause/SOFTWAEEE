// Satu tempat wisata: gambar, jam buka, jam kunjungan, dan harga untuk semua orang.
import type { Attraction } from "@buywaee/contracts";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ATTRACTION_PHOTOS, attractionArt } from "@/lib/artwork";
import { formatClock, formatDay, formatRupiah } from "@/lib/format";
import { visitTimes } from "@/lib/trip-draft";
import { cn } from "@/lib/utils";

interface AttractionCardProps {
  attraction: Attraction;
  date: string;
  chosenDate?: string; // tanggal kalau tempat ini sudah dipilih
  clash: string | null; // alasan tidak muat di tanggal itu
  disabled: boolean;
  onSelect: () => void;
}

export function AttractionCard({ attraction, date, chosenDate, clash, disabled, onSelect }: AttractionCardProps) {
  const { id, name, description, openTime, closeTime, price, totalPrice } = attraction;
  const photo = ATTRACTION_PHOTOS[id];
  const isChosenHere = chosenDate === date;
  const visit = visitTimes(attraction, date);

  return (
    <article
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-2xl border-2 bg-card",
        chosenDate ? "border-primary" : "border-card",
      )}
    >
      <div className="relative aspect-16/10 bg-sea">
        {photo ? (
          <Image
            src={photo.src}
            alt=""
            fill
            sizes="(max-width: 40rem) 100vw, 25rem"
            className="object-cover"
            style={{ objectPosition: photo.position }}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- ilustrasi SVG tidak perlu dioptimalkan
          <img src={attractionArt(id)} alt="" loading="lazy" className="size-full object-cover" />
        )}
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex-1">
          <h2 className="text-xl leading-snug tracking-tight">{name}</h2>
          <p className="text-muted-foreground">{description}</p>
          <p className={cn("mt-2 text-[0.9375rem]", clash && !isChosenHere ? "font-semibold text-warning" : undefined)}>
            {clash && !isChosenHere
              ? clash
              : `Kunjungan ${formatClock(visit.startAt)}–${formatClock(visit.endAt)}, buka ${openTime.replace(":", ".")}–${closeTime.replace(":", ".")}`}
          </p>
          {chosenDate && !isChosenHere ? (
            <p className="text-[0.9375rem] font-semibold text-primary">Dipilih untuk {formatDay(chosenDate)}</p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="figures text-[1.375rem] leading-tight font-semibold text-primary">{formatRupiah(totalPrice)}</p>
            <p className="text-[0.9375rem] text-muted-foreground">{formatRupiah(price)} per orang</p>
          </div>
          <Button
            size="sm"
            variant={isChosenHere ? "outline" : "primary"}
            disabled={disabled || (clash !== null && !isChosenHere)}
            aria-pressed={isChosenHere}
            aria-label={`Pilih ${name} untuk ${formatDay(date)}`}
            onClick={onSelect}
            className="min-w-24"
          >
            {isChosenHere ? "Dipilih" : chosenDate ? `Pindah ke ${formatDay(date, true)}` : "Pilih"}
          </Button>
        </div>
      </div>
    </article>
  );
}
