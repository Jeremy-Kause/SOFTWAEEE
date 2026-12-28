// Peta geografis asli Pulau Jawa interaktif: hover/klik hub, animasi rute, fokus zoom, dan pratinjau opsi perbaikan.
"use client";

import type { Plan } from "@buywaee/contracts";
import Image from "next/image";
import { useId, useState } from "react";
import { ARTWORK, getHubMeta, JAVA_HUBS, type HubMeta } from "@/lib/artwork";
import { formatDuration, formatTimeWib } from "@/lib/format";

interface JavaCorridorMapProps {
  fromCity: string;
  toCity: string;
  status: Plan["status"];
  departAt?: string;
  arriveAt?: string;
  replacementMode?: "TRAIN" | "BUS" | "PLANE" | null;
  replacementLabel?: string | null;
  onSelectHub?: (cityId: string) => void;
  compact?: boolean;
}

const HUB_LIST = Object.values(JAVA_HUBS);

const HUB_SUMMARY: Record<string, string> = {
  jakarta: "Stasiun Pasar Senen · Soekarno-Hatta · Pulo Gebang",
  bandung: "Kereta 3 jam · Bus 3,5 jam dari Jakarta",
  semarang: "Kereta 6 jam · Pesawat 1 jam 5 mnt",
  yogyakarta: "Kereta 7 jam · Bus 9 jam · Pesawat 1 jam 15 mnt",
  surabaya: "Kereta 9 jam · Pesawat 1 jam 30 mnt",
  malang: "Kereta 14 jam · Bus 15 jam dari Jakarta",
};

function curvePath(x1: number, y1: number, x2: number, y2: number, lift = 58): string {
  const mx = (x1 + x2) / 2;
  const my = Math.min(y1, y2) - lift;
  return `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
}

export function JavaCorridorMap({
  fromCity,
  toCity,
  status,
  departAt,
  arriveAt,
  replacementMode = null,
  replacementLabel = null,
  onSelectHub,
  compact = false,
}: JavaCorridorMapProps) {
  const svgUid = useId().replace(/:/g, "");
  const routeGradId = `javaRouteGrad-${svgUid}`;
  const repairGradId = `repairArcGrad-${svgUid}`;
  const hubHaloId = `hubHalo-${svgUid}`;
  const routeGlowId = `routeGlow-${svgUid}`;
  const [zoomLevel, setZoomLevel] = useState<1 | 1.45 | 1.85>(1);
  const [hoveredHub, setHoveredHub] = useState<HubMeta | null>(null);

  const origin = getHubMeta(fromCity);
  const dest = getHubMeta(toCity);
  const isDisrupted = status === "DISRUPTED";
  const accent = isDisrupted ? "#eb6b79" : "#5ea6f7";
  const primaryPath = curvePath(origin.x, origin.y, dest.x, dest.y, 58);

  // Lintasan alternatif (pratinjau perbaikan): pesawat melengkung tinggi, bus rendah menyusuri pantura/tengah
  const replacementLift = replacementMode === "PLANE" ? 96 : replacementMode === "BUS" ? 20 : 62;
  const replacementPath = replacementMode ? curvePath(origin.x, origin.y, dest.x, dest.y, replacementLift) : null;

  const midX = ((origin.x + dest.x) / 2 / 1000) * 100;
  const midY = ((origin.y + dest.y) / 2 / 402) * 100;

  return (
    <div className="relative overflow-hidden rounded-xl border border-[var(--hairline-mid)] bg-[#0a0c10] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
      <div className={`relative w-full overflow-hidden ${compact ? "aspect-[1000/385]" : "aspect-[1000/420]"}`}>
        <div
          className="relative h-full w-full transition-transform duration-500 ease-[var(--ease-out)]"
          style={{
            transformOrigin: `${midX}% ${midY}%`,
            transform: `scale(${zoomLevel})`,
          }}
        >
          <Image
            src={ARTWORK.javaMap}
            alt={`Peta geografis Pulau Jawa: rute ${origin.name} ke ${dest.name}`}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 820px"
            className="object-cover select-none"
          />

          <svg viewBox="0 0 1000 402" className="absolute inset-0 h-full w-full">
            <defs>
              <linearGradient id={routeGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={accent} stopOpacity="0.6" />
                <stop offset="50%" stopColor={isDisrupted ? "#f5909b" : "#a3d0ff"} stopOpacity="1" />
                <stop offset="100%" stopColor={accent} stopOpacity="0.95" />
              </linearGradient>
              <linearGradient id={repairGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#55c48c" stopOpacity="0.7" />
                <stop offset="50%" stopColor="#98c8ff" stopOpacity="1" />
                <stop offset="100%" stopColor="#55c48c" stopOpacity="0.95" />
              </linearGradient>
              <radialGradient id={hubHaloId} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={accent} stopOpacity="0.5" />
                <stop offset="100%" stopColor={accent} stopOpacity="0" />
              </radialGradient>
              <filter id={routeGlowId} x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Jaringan rute koridor lain */}
            {HUB_LIST.filter((h) => h.id !== "jakarta").map((hub) => (
              <path
                key={hub.id}
                d={curvePath(JAVA_HUBS.jakarta.x, JAVA_HUBS.jakarta.y, hub.x, hub.y, 38)}
                fill="none"
                stroke="rgba(255,255,255,0.11)"
                strokeWidth="1.2"
                strokeDasharray="4 6"
              />
            ))}

            {/* Busur rute utama */}
            <path
              d={primaryPath}
              fill="none"
              stroke={accent}
              strokeOpacity={replacementPath ? "0.14" : "0.28"}
              strokeWidth="7"
              filter={`url(#${routeGlowId})`}
            />
            <path
              d={primaryPath}
              fill="none"
              stroke={`url(#${routeGradId})`}
              strokeOpacity={replacementPath ? "0.45" : "1"}
              strokeWidth={replacementPath ? "2" : "2.8"}
              strokeLinecap="round"
              strokeDasharray={isDisrupted ? "7 7" : "10 6"}
              className={replacementPath ? undefined : "route-flow"}
            />

            {/* Busur pratinjau opsi pengganti (pada halaman Perbaikan) */}
            {replacementPath ? (
              <>
                <path
                  d={replacementPath}
                  fill="none"
                  stroke="#55c48c"
                  strokeOpacity="0.3"
                  strokeWidth="8"
                  filter={`url(#${routeGlowId})`}
                />
                <path
                  d={replacementPath}
                  fill="none"
                  stroke={`url(#${repairGradId})`}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="10 6"
                  className="route-flow"
                />
              </>
            ) : null}

            {/* Titik cahaya bergerak menyusuri lintasan aktif */}
            {!isDisrupted ? (
              <circle r="4.5" fill="#d9ecff" filter={`url(#${routeGlowId})`}>
                <animateMotion dur="5.5s" repeatCount="indefinite" path={primaryPath} />
              </circle>
            ) : replacementPath ? (
              <circle r="4.5" fill="#8ff0be" filter={`url(#${routeGlowId})`}>
                <animateMotion dur={replacementMode === "PLANE" ? "2.6s" : "5s"} repeatCount="indefinite" path={replacementPath} />
              </circle>
            ) : null}

            {/* Halo kota asal & tujuan */}
            <circle cx={origin.x} cy={origin.y} r="30" fill={`url(#${hubHaloId})`} />
            <circle cx={dest.x} cy={dest.y} r="34" fill={`url(#${hubHaloId})`} />

            {/* Pin interaktif 6 kota Pulau Jawa (mendukung fokus & keyboard) */}
            {HUB_LIST.map((hub) => {
              const isOrigin = hub.id === origin.id;
              const isDest = hub.id === dest.id;
              const active = isOrigin || isDest;
              const isHover = hoveredHub?.id === hub.id;
              const labelBelow = hub.id === "bandung" || hub.id === "yogyakarta" || hub.id === "malang";
              const triggerHub = () => {
                setHoveredHub(hub);
                if (onSelectHub && hub.id !== "jakarta") {
                  onSelectHub(hub.id);
                }
              };

              return (
                <g
                  key={hub.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`${hub.name}: ${HUB_SUMMARY[hub.id]}`}
                  onMouseEnter={() => setHoveredHub(hub)}
                  onMouseLeave={() => setHoveredHub((curr) => (curr?.id === hub.id ? null : curr))}
                  onFocus={() => setHoveredHub(hub)}
                  onBlur={() => setHoveredHub((curr) => (curr?.id === hub.id ? null : curr))}
                  onClick={triggerHub}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      triggerHub();
                    }
                  }}
                  className="cursor-pointer focus:outline-none"
                >
                  {active || isHover ? (
                    <circle
                      cx={hub.x}
                      cy={hub.y}
                      r={isHover ? 16 : 13}
                      fill="none"
                      stroke={active ? accent : "#98c8ff"}
                      strokeOpacity="0.6"
                      strokeWidth="1.4"
                    />
                  ) : null}
                  <circle
                    cx={hub.x}
                    cy={hub.y}
                    r={active || isHover ? 6.5 : 4.5}
                    fill={active ? accent : isHover ? "#98c8ff" : "#707c8e"}
                    stroke="#07080b"
                    strokeWidth="2.2"
                  />

                  <g transform={`translate(${hub.x}, ${hub.y + (labelBelow ? 24 : -16)})`}>
                    <rect
                      x={active || isHover ? -40 : -24}
                      y="-10"
                      width={active || isHover ? 80 : 48}
                      height="19"
                      rx="5"
                      fill="rgba(7, 8, 11, 0.86)"
                      stroke={
                        active
                          ? "rgba(152, 200, 255, 0.42)"
                          : isHover
                            ? "rgba(255,255,255,0.3)"
                            : "rgba(255,255,255,0.12)"
                      }
                      strokeWidth="1"
                    />
                    <text
                      x="0"
                      y="3.5"
                      textAnchor="middle"
                      fill={active || isHover ? "#f4f7fb" : "#a8b3c2"}
                      fontSize={active || isHover ? "11.5" : "10"}
                      fontWeight={active || isHover ? "600" : "500"}
                      fontFamily="sans-serif"
                    >
                      {active || isHover ? hub.name : hub.code}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Vignette lembut */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 shadow-[inset_0_0_42px_rgba(7,8,11,0.78)]"
        />

        {/* HUD kiri atas: rute aktif atau pratinjau pengganti */}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2 rounded-lg border border-[var(--hairline-mid)] bg-[rgba(9,11,14,0.84)] px-2.5 py-1.5 backdrop-blur-md">
          <span
            className="h-2 w-2 rounded-full"
            style={{
              backgroundColor: replacementMode
                ? "var(--safe-ink)"
                : isDisrupted
                  ? "var(--danger-ink)"
                  : "var(--safe-ink)",
            }}
            aria-hidden="true"
          />
          <span className="font-mono text-[11px] font-semibold text-[var(--ink-1)]">
            {origin.code} → {dest.code}
          </span>
          {replacementLabel ? (
            <span className="text-[11px] font-medium text-[var(--safe-ink)]">· {replacementLabel}</span>
          ) : departAt && arriveAt ? (
            <span className="tabular hidden font-mono text-[11px] text-[var(--ink-2)] sm:inline">
              · {formatTimeWib(departAt)}–{formatTimeWib(arriveAt)} ({formatDuration(departAt, arriveAt)})
            </span>
          ) : null}
        </div>

        {/* HUD kanan atas: kontrol zoom presisi */}
        <div className="absolute top-3 right-3 flex items-center gap-1 rounded-lg border border-[var(--hairline-mid)] bg-[rgba(9,11,14,0.84)] p-0.5 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setZoomLevel((z) => (z === 1 ? 1.45 : z === 1.45 ? 1.85 : 1))}
            className="h-6 cursor-pointer rounded-md px-2 text-[11px] font-medium text-[var(--ink-2)] transition-colors hover:bg-[rgba(255,255,255,0.08)] hover:text-[var(--ink-1)]"
          >
            {zoomLevel === 1 ? "Fokus Rute" : zoomLevel === 1.45 ? "Lebih Dekat" : "Semua Jawa"}
          </button>
        </div>

        {/* Kartu info kota mengambang saat hover/klik pin */}
        {hoveredHub ? (
          <div className="pointer-events-none absolute bottom-3 left-3 max-w-[260px] rounded-xl border border-[var(--hairline-mid)] bg-[rgba(11,13,18,0.9)] px-3 py-2 shadow-lg backdrop-blur-md">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] font-bold text-[var(--earth-bright)]">{hoveredHub.code}</span>
              <span className="text-[12px] font-semibold text-[var(--ink-1)]">{hoveredHub.name}</span>
            </div>
            <p className="mt-0.5 text-[11px] text-[var(--ink-3)]">{HUB_SUMMARY[hoveredHub.id]}</p>
          </div>
        ) : null}

        <span className="pointer-events-none absolute right-2.5 bottom-2 rounded bg-[rgba(7,8,11,0.72)] px-1.5 py-0.5 text-[9px] text-[var(--ink-3)]">
          Peta © Esri, HERE
        </span>
      </div>
    </div>
  );
}
