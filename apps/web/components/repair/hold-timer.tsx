// Sisa waktu kursi pengganti ditahan (15 menit), atau keterangan bahwa waktunya habis.
"use client";

import { ClockIcon } from "@/components/ui/icons";
import { useNow } from "@/hooks/use-now";
import { formatCountdown } from "@/lib/format";

export function HoldTimer({ expiresAt }: { expiresAt: string }) {
  const left = Math.floor((Date.parse(expiresAt) - useNow()) / 1000);
  return (
    <p className="inline-flex items-center gap-2 font-medium">
      <ClockIcon size={20} className="text-primary" />
      {left > 0 ? (
        <span>
          Kursi ditahan <span className="figures font-semibold">{formatCountdown(left)}</span>
        </span>
      ) : (
        <span className="text-destructive">Waktu tahan kursi habis</span>
      )}
    </p>
  );
}
