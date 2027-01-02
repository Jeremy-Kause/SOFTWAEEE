// Gambar satu pesanan: kendaraan, hotel, atau tempat wisatanya.
import type { PlanItem } from "@buywaee/contracts";
import Image from "next/image";
import { ATTRACTION_PHOTOS, attractionArt, hotelArt, VEHICLE_ART } from "@/lib/artwork";
import { cn } from "@/lib/utils";

interface ItemArtProps {
  item: Pick<PlanItem, "type" | "mode" | "refId" | "title">;
  className?: string;
}

export function ItemArt({ item: { type, mode, refId, title }, className }: ItemArtProps) {
  const photo = type === "ATTRACTION" ? ATTRACTION_PHOTOS[refId] : undefined;
  if (photo) {
    return (
      <span className={cn("relative block", className)}>
        <Image src={photo.src} alt="" fill sizes="20rem" className="object-cover" style={{ objectPosition: photo.position }} />
      </span>
    );
  }
  const src =
    type === "HOTEL" ? hotelArt(title.split(",")[0]) : type === "ATTRACTION" ? attractionArt(refId) : VEHICLE_ART[mode ?? "TRAIN"];
  // eslint-disable-next-line @next/next/no-img-element -- ilustrasi SVG tidak perlu dioptimalkan
  return <img src={src} alt="" loading="lazy" className={cn("block object-cover object-[50%_62%]", className)} />;
}
