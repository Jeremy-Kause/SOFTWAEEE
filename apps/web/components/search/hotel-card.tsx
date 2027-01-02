// Satu hotel beserta tipe kamarnya. Jumlah kamar sudah dihitung untuk semua tamu.
import type { Room } from "@buywaee/contracts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { hotelArt } from "@/lib/artwork";
import { formatRupiah } from "@/lib/format";
import type { HotelGroup } from "@/lib/hotel-groups";
import { cn } from "@/lib/utils";

interface HotelCardProps {
  group: HotelGroup;
  nights: number;
  isCheapest: boolean;
  selectedRoomId?: string;
  disabled: boolean;
  onSelect: (room: Room) => void;
}

export function HotelCard({ group, nights, isCheapest, selectedRoomId, disabled, onSelect }: HotelCardProps) {
  const { hotel, area, stars, rating, description, facilities, rooms } = group;
  const isSelected = rooms.some(({ roomId }) => roomId === selectedRoomId);

  return (
    <article
      className={cn(
        "flex flex-col overflow-hidden rounded-2xl border-2 bg-card md:flex-row",
        isSelected ? "border-primary" : "border-card",
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- ilustrasi SVG tidak perlu dioptimalkan */}
      <img src={hotelArt(hotel)} alt="" loading="lazy" className="h-44 w-full object-cover md:h-auto md:w-72" />

      <div className="min-w-0 flex-1 p-5 sm:px-7">
        <h2 className="title-md flex flex-wrap items-center gap-x-3 gap-y-1">
          {hotel}
          {isCheapest ? <Badge tone="info">Termurah</Badge> : null}
        </h2>
        <p className="text-muted-foreground">
          {area}, bintang {stars}
          {rating === null ? "" : `, nilai ${rating.toLocaleString("id-ID")} dari 5`}
        </p>
        <p className="mt-2">{description}</p>
        <ul aria-label="Fasilitas" className="mt-3 flex flex-wrap gap-1.5">
          {facilities.map((facility) => (
            <li key={facility} className="rounded-sm bg-muted px-2.5 py-0.5 text-[0.9375rem]">
              {facility}
            </li>
          ))}
        </ul>

        <ul aria-label={`Tipe kamar di ${hotel}`} className="mt-4 divide-y border-t">
          {rooms.map((room) => {
            const isChosen = room.roomId === selectedRoomId;
            return (
              <li key={room.roomId} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-3.5 last:pb-0">
                <div className="min-w-0 flex-1 basis-40">
                  <h3>{room.room}</h3>
                  <p className="text-[0.9375rem] text-muted-foreground">
                    {room.roomsNeeded} kamar, {nights} malam
                  </p>
                </div>
                <div className="text-right max-sm:text-left">
                  <p className="figures text-xl font-semibold text-primary">{formatRupiah(room.totalPrice)}</p>
                  <p className="text-[0.9375rem] text-muted-foreground">
                    {formatRupiah(Math.round(room.totalPrice / nights))} per malam
                  </p>
                </div>
                <Button
                  size="sm"
                  variant={isChosen ? "outline" : "primary"}
                  disabled={disabled}
                  aria-pressed={isChosen}
                  aria-label={`Pilih ${room.room} di ${hotel}`}
                  onClick={() => onSelect(room)}
                  className="min-w-26"
                >
                  {isChosen ? "Dipilih" : "Pilih"}
                </Button>
              </li>
            );
          })}
        </ul>
      </div>
    </article>
  );
}
