// Peta Indonesia untuk rute di luar Jawa dan rute beberapa kota: busur tiap ruas, fokus rute, dan pratinjau pengganti.
"use client";

import type { City, Plan } from "@buywaee/contracts";
import { useState } from "react";
import { formatDuration, formatTime } from "@/lib/format";
import { focusBox, ISLAND_PATHS, MAP_HEIGHT, MAP_WIDTH, project, type MapPoint } from "@/lib/indonesia-map";
import { routeCodes } from "@/lib/plan-route";

interface IndonesiaMapProps {
  allCities: City[];
  route: City[]; // kota berurutan, termasuk kota asal
  status: Plan["status"];
  departAt?: string;
  arriveAt?: string;
  disruptedLeg?: { from: string; to: string } | null; // nama kota
  replacementLabel?: string | null;
  onSelectHub?: (cityId: string) => void;
  compact?: boolean;
}

const EARTH = "#5ea6f7";
const DANGER = "#eb6b79";
const SAFE = "#55c48c";
const FULL_BOX = { x: 0, y: 0, width: MAP_WIDTH, height: MAP_HEIGHT };

// Busur melengkung ke atas, makin jauh makin tinggi
function arc(from: MapPoint, to: MapPoint, lift = 0.22): string {
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  return `M${from.x} ${from.y}Q${(from.x + to.x) / 2} ${Math.min(from.y, to.y) - distance * lift} ${to.x} ${to.y}`;
}

export function IndonesiaMap({
  allCities,
  route,
  status,
  departAt,
  arriveAt,
  disruptedLeg = null,
  replacementLabel = null,
  onSelectHub,
  compact = false,
}: IndonesiaMapProps) {
  const [showAll, setShowAll] = useState(false);

  const pointOf = (city: City) => project(city.longitude, city.latitude);
  const routePoints = route.map(pointOf);
  const box = showAll || route.length === 0 ? FULL_BOX : focusBox(routePoints);
  const unit = box.width / MAP_WIDTH; // ukuran titik dan teks tetap sama walau peta diperbesar
  const onRoute = new Set(route.map(({ id }) => id));

  // Pulang lewat ruas yang sama tidak digambar dua kali
  const legs = route.slice(1).flatMap((to, i) => {
    const from = route[i];
    const isRepeated = route.slice(1, i + 1).some((city, j) => city.id === from.id && route[j].id === to.id);
    return isRepeated ? [] : [{ from, to }];
  });
  const isDisruptedLeg = ({ from, to }: { from: City; to: City }) =>
    disruptedLeg !== null && [from.name, to.name].includes(disruptedLeg.from) && [from.name, to.name].includes(disruptedLeg.to);

  return (
    <div className="relative overflow-hidden rounded-xl border border-[var(--hairline-mid)] bg-[#0a0c10] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
      <svg
        viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`}
        preserveAspectRatio="xMidYMid slice"
        role={onSelectHub ? "group" : "img"}
        aria-label={`Peta Indonesia: rute ${route.map(({ name }) => name).join(", ")}`}
        className={`block w-full ${compact ? "aspect-[1000/385]" : "aspect-[1000/420]"}`}
      >
        {ISLAND_PATHS.map((path) => (
          <path
            key={path}
            d={path}
            fill="rgba(255,255,255,0.055)"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth={1.1 * unit}
            strokeLinejoin="round"
          />
        ))}

        {legs.map((leg) => {
          const path = arc(pointOf(leg.from), pointOf(leg.to));
          const disrupted = isDisruptedLeg(leg);
          const color = disrupted ? DANGER : EARTH;
          return (
            <g key={`${leg.from.id}-${leg.to.id}`} fill="none" strokeLinecap="round">
              <path d={path} stroke={color} strokeOpacity="0.2" strokeWidth={8 * unit} />
              <path
                d={path}
                stroke={color}
                strokeWidth={2.6 * unit}
                strokeDasharray={disrupted ? `${6 * unit} ${6 * unit}` : undefined}
              />
              {disrupted && replacementLabel ? (
                <path d={arc(pointOf(leg.from), pointOf(leg.to), 0.42)} stroke={SAFE} strokeWidth={3 * unit} />
              ) : null}
            </g>
          );
        })}

        {allCities.map((city) => {
          const { x, y } = pointOf(city);
          const active = onRoute.has(city.id);
          const select = onSelectHub ? () => onSelectHub(city.id) : undefined;
          // Label di bawah titik kalau ada kota lain yang dekat di atasnya. Label kota di rute lebih lebar.
          const [reachX, reachY] = active ? [90 * unit, 45 * unit] : [30 * unit, 20 * unit];
          const hasNeighborAbove = (active ? routePoints : allCities.map(pointOf)).some(
            (other) => other.y < y && y - other.y < reachY && Math.abs(other.x - x) < reachX,
          );
          const label = active ? city.name : city.code;
          const labelWidth = (label.length * (active ? 7 : 6.5) + 12) * unit;
          return (
            <g
              key={city.id}
              role={select ? "button" : undefined}
              tabIndex={select ? 0 : undefined}
              aria-label={select ? `Pilih ${city.name}` : undefined}
              onClick={select}
              onKeyDown={(event) => {
                if (select && (event.key === "Enter" || event.key === " ")) {
                  event.preventDefault();
                  select();
                }
              }}
              className={select ? "cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--earth)]" : undefined}
            >
              <title>{`${city.name}, ${city.province}`}</title>
              <circle cx={x} cy={y} r={14 * unit} fill="transparent" />
              <circle
                cx={x}
                cy={y}
                r={(active ? 5.5 : 3) * unit}
                fill={active ? EARTH : "#707c8e"}
                stroke="#07080b"
                strokeWidth={2 * unit}
              />
              <g transform={`translate(${x} ${y + (hasNeighborAbove ? 19 : -15) * unit})`}>
                {active ? (
                  <rect
                    x={-labelWidth / 2}
                    y={-9 * unit}
                    width={labelWidth}
                    height={17 * unit}
                    rx={5 * unit}
                    fill="rgba(7,8,11,0.86)"
                    stroke="rgba(152,200,255,0.42)"
                    strokeWidth={unit}
                  />
                ) : null}
                <text
                  y={3.5 * unit}
                  textAnchor="middle"
                  fill={active ? "#f4f7fb" : "#727c8c"}
                  fontSize={(active ? 11.5 : 9.5) * unit}
                  fontWeight={active ? 600 : 500}
                >
                  {label}
                </text>
              </g>
            </g>
          );
        })}
      </svg>

      {/* Di layar sempit menutupi rute; rutenya sudah tertulis di atas peta */}
      {route.length > 0 ? (
        <div className="absolute bottom-3 left-3 hidden max-w-[75%] flex-wrap sm:flex items-center gap-2 rounded-lg border border-[var(--hairline-mid)] bg-[rgba(9,11,14,0.84)] px-2.5 py-1.5 backdrop-blur-md">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: status === "DISRUPTED" && !replacementLabel ? "var(--danger-ink)" : "var(--safe-ink)" }}
            aria-hidden="true"
          />
          <span className="font-mono text-[11px] font-semibold text-[var(--ink-1)]">{routeCodes(route.map(({ code }) => code))}</span>
          {replacementLabel ? (
            <span className="text-[11px] font-medium text-[var(--safe-ink)]">· {replacementLabel}</span>
          ) : departAt && arriveAt && legs.length === 1 ? (
            <span className="tabular hidden font-mono text-[11px] text-[var(--ink-2)] sm:inline">
              · {formatTime(departAt)}–{formatTime(arriveAt)} ({formatDuration(departAt, arriveAt)})
            </span>
          ) : null}
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setShowAll((value) => !value)}
        className="absolute top-3 right-3 h-7 cursor-pointer rounded-lg border border-[var(--hairline-mid)] bg-[rgba(9,11,14,0.84)] px-2.5 text-[11px] font-medium text-[var(--ink-2)] backdrop-blur-md transition-colors hover:text-[var(--ink-1)]"
      >
        {showAll ? "Fokus Rute" : "Semua Indonesia"}
      </button>
    </div>
  );
}
