// Peta rute perjalanan: garis tiap ruas, lama perjalanannya, dan nama kota. Di Jawa memakai peta Esri yang lebih rinci.
"use client";

import type { City } from "@buywaee/contracts";
import { KindIcon } from "@/components/search/kind-icon";
import { IndonesiaMap } from "@/components/trip/indonesia-map";
import { JavaCorridorMap } from "@/components/trip/java-corridor-map";
import { useElementSize } from "@/hooks/use-element-size";
import { useSession } from "@/hooks/use-session";
import { JAVA_HUBS } from "@/lib/artwork";
import { MODE_KIND } from "@/lib/catalog-kinds";
import { arcBetween, frameMap, project, type MapPoint } from "@/lib/indonesia-map";
import type { MapLeg } from "@/lib/plan-route";
import { cn } from "@/lib/utils";

const BEND = { TRAIN: 0.19, PLANE: 0.3, BUS: 0.13 };
const LINE = {
  primary: { className: "stroke-primary", strokeWidth: 5 },
  soft: { className: "stroke-route-soft", strokeWidth: 4 },
  canceled: { className: "stroke-destructive", strokeWidth: 3, strokeDasharray: "2 9" },
};
const MIN_BADGE_GAP = 200; // jarak dua kota di layar supaya lencananya tidak menutupi nama kota

interface RouteMapProps {
  cities: string[]; // nama kota berurutan; kosong berarti seluruh Indonesia
  legs?: MapLeg[];
  highlight?: string; // kota yang disorot saat belum ada rute
  className?: string;
}

export function RouteMap({ cities: names, legs = [], highlight, className }: RouteMapProps) {
  const { cities } = useSession();
  const [ref, size] = useElementSize<HTMLDivElement>();

  const route = [...new Set(names)].flatMap((name) => cities.find((city) => city.name === name) ?? []);
  const isJava = route.length > 0 && route.every(({ id }) => id in JAVA_HUBS);
  const pointOf = (city: City): MapPoint => (isJava ? JAVA_HUBS[city.id] : project(city.longitude, city.latitude));
  const label = route.length ? `Peta rute ${names.join(", ")}` : "Peta 18 kota tujuan di Indonesia";

  const frame =
    size && cities.length
      ? frameMap((route.length ? route : cities).map(pointOf), size, isJava ? { minWidth: 400, left: 52, right: 955 } : undefined)
      : null;

  const overlay = (() => {
    if (!frame || !size) return null;
    const scale = size.width / frame.width;
    const toPixel = ({ x, y }: MapPoint) => ({ left: (x - frame.x) * scale, top: (y - frame.y) * scale });
    const shown = route.length ? route : cities;
    const pixels = new Map(shown.map((city) => [city.name, toPixel(pointOf(city))]));
    const arcs = legs.flatMap((leg) => {
      const [from, to] = [leg.from, leg.to].map((name) => cities.find((city) => city.name === name));
      if (!from || !to) return [];
      const arc = arcBetween(pointOf(from), pointOf(to), BEND[leg.mode] + (leg.tone === "canceled" ? 0.12 : 0));
      const [a, b] = [toPixel(pointOf(from)), toPixel(pointOf(to))];
      const gap = Math.hypot(a.left - b.left, a.top - b.top);
      return [{ ...leg, path: arc.path, badge: leg.label && gap > MIN_BADGE_GAP && leg.tone !== "canceled" ? toPixel(arc.middle) : null }];
    });
    return { shown, pixels, arcs };
  })();

  return (
    <div ref={ref} role="img" aria-label={label} className={cn("relative overflow-hidden bg-sea", className)}>
      {frame && overlay ? (
        <>
          <svg
            aria-hidden="true"
            viewBox={`${frame.x} ${frame.y} ${frame.width} ${frame.height}`}
            preserveAspectRatio="none"
            className="absolute inset-0 size-full"
          >
            {isJava ? <JavaCorridorMap /> : <IndonesiaMap />}
            {/* Rute yang sama bisa muncul dua kali, jadi urutannya yang menjadi kunci */}
            {overlay.arcs.map(({ tone, path }, index) => (
              <path
                key={index}
                d={path}
                fill="none"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                {...LINE[tone]}
              />
            ))}
          </svg>

          {/* Daratan yang terpotong di tepi bawah memudar ke laut */}
          <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-10 bg-linear-to-b from-transparent to-sea" />

          {overlay.shown.map(({ name }, index) => {
            const { left, top } = overlay.pixels.get(name)!;
            const isOnRoute = route.length > 0;
            const isNamed = isOnRoute || name === highlight;
            // Nama ditaruh di bawah kalau ada kota lain tepat di atasnya
            const isCrowded = [...overlay.pixels].some(
              ([other, spot]) => other !== name && spot.top < top && top - spot.top < 60 && Math.abs(spot.left - left) < 110,
            );
            const isBelow = isOnRoute && (isCrowded || (route.length === 2 && index === 1));
            return (
              <div key={name} className="absolute size-0" style={{ left, top }}>
                <span
                  className={cn(
                    "absolute -translate-1/2 rounded-full border-primary bg-background",
                    isNamed ? "size-4.5 border-5" : "size-3 border-3 border-route-soft",
                  )}
                />
                {isNamed ? (
                  <span
                    className={cn(
                      "absolute -translate-x-1/2 rounded-full px-3 py-0.5 text-[0.9375rem] font-semibold whitespace-nowrap shadow-[0_4px_14px_-6px_rgba(28,43,51,0.45)]",
                      isBelow ? "top-4" : "bottom-4",
                      isOnRoute && index > 0 ? "bg-primary text-primary-foreground" : "bg-background",
                    )}
                  >
                    {name}
                  </span>
                ) : null}
              </div>
            );
          })}

          {overlay.arcs.map(({ mode, label: text, badge }, index) =>
            badge ? (
              <span
                key={index}
                className="absolute flex -translate-1/2 items-center gap-2 rounded-full bg-background py-1 pr-3.5 pl-2 text-[0.9375rem] font-semibold whitespace-nowrap shadow-[0_4px_14px_-6px_rgba(28,43,51,0.45)]"
                style={badge}
              >
                <KindIcon kind={MODE_KIND[mode]} size={22} className="text-primary" />
                {text}
              </span>
            ) : null,
          )}

          {isJava ? <span className="absolute bottom-1.5 left-4 text-sm text-muted-foreground">Peta © Esri, HERE</span> : null}
        </>
      ) : null}
    </div>
  );
}
