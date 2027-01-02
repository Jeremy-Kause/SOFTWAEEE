// Kartu detail pesanan atau stasiun/bandara/terminal dari marker peta beserta legenda dan tautan GeoJSON.
"use client";

import { KindIcon } from "@/components/search/kind-icon";
import { Badge } from "@/components/ui/badge";
import { CloseIcon } from "@/components/ui/icons";
import { MODE_KIND } from "@/lib/catalog-kinds";
import { formatRupiah, itemStatusMeta } from "@/lib/format";
import { geojsonIoUrl, type MapHubMarker, type MapPlaceMarker, type PlanGeoJSON } from "@/lib/plan-geojson";
import type { TravelMode } from "@/lib/stations";
import { cn } from "@/lib/utils";

export function markerKind(marker: Pick<MapPlaceMarker, "itemType" | "mode">) {
  if (marker.itemType === "HOTEL") return "hotels" as const;
  if (marker.itemType === "ATTRACTION") return "attractions" as const;
  return MODE_KIND[marker.mode ?? "TRAIN"];
}

export function markerToneClass(marker: Pick<MapPlaceMarker, "itemType" | "status">): string {
  if (marker.status === "DISRUPTED") return "bg-destructive text-destructive-foreground ring-2 ring-background";
  if (marker.status === "AFFECTED") return "bg-warning text-white ring-2 ring-background";
  if (marker.itemType === "HOTEL") return "bg-foreground text-background ring-2 ring-background";
  if (marker.itemType === "ATTRACTION") return "bg-emerald-600 text-white ring-2 ring-background";
  return "bg-primary text-primary-foreground ring-2 ring-background";
}

function hubRoleLabel(roles: MapHubMarker["roles"]): string {
  if (roles.includes("DEPARTURE") && roles.includes("ARRIVAL")) return "Titik berangkat & tiba";
  return roles.includes("DEPARTURE") ? "Titik berangkat" : "Titik tiba";
}

interface MapItemPopupProps {
  marker: MapPlaceMarker;
  onClose: () => void;
}

export function MapItemPopup({ marker, onClose }: MapItemPopupProps) {
  const status = itemStatusMeta(marker.status);
  return (
    <div
      role="dialog"
      aria-label={`Detail ${marker.title}`}
      className="pointer-events-auto absolute inset-x-3 bottom-3 z-20 rounded-2xl border bg-card/95 p-3.5 shadow-[0_10px_30px_-10px_rgba(28,43,51,0.35)] backdrop-blur-xs sm:right-auto sm:max-w-sm"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full", markerToneClass(marker))}>
            <KindIcon kind={markerKind(marker)} size={16} />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">{marker.subtitle}</span>
              <Badge tone={status.tone}>{status.label}</Badge>
            </div>
            <p className="truncate text-[0.9375rem] font-semibold">{marker.title}</p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Tutup detail marker"
          onClick={onClose}
          className="-mt-1 -mr-1 flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <CloseIcon size={16} />
        </button>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t pt-2 text-xs text-muted-foreground">
        <span>
          {marker.fromCity ? `${marker.fromCity} → ${marker.city} · ` : ""}
          {marker.schedule}
        </span>
        <span className="figures text-sm font-semibold text-foreground">{formatRupiah(marker.price)}</span>
      </div>
    </div>
  );
}

interface MapHubPopupProps {
  hub: MapHubMarker;
  onClose: () => void;
}

export function MapHubPopup({ hub, onClose }: MapHubPopupProps) {
  return (
    <div
      role="dialog"
      aria-label={`Detail ${hub.name}`}
      className="pointer-events-auto absolute inset-x-3 bottom-3 z-20 rounded-2xl border bg-card/95 p-3.5 shadow-[0_10px_30px_-10px_rgba(28,43,51,0.35)] backdrop-blur-xs sm:right-auto sm:max-w-sm"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-lg text-white",
              hub.mode === "BUS" ? "bg-teal-700" : "bg-primary",
            )}
          >
            <KindIcon kind={MODE_KIND[hub.mode]} size={16} />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">{hub.kindLabel}</span>
              {hub.code ? <Badge tone="info">{hub.code}</Badge> : null}
              <span className="text-xs text-muted-foreground">· {hub.city}</span>
            </div>
            <p className="truncate text-[0.9375rem] font-semibold">{hub.name}</p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Tutup detail stasiun atau bandara"
          onClick={onClose}
          className="-mt-1 -mr-1 flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <CloseIcon size={16} />
        </button>
      </div>
      <div className="mt-2 space-y-1 border-t pt-2 text-xs text-muted-foreground">
        <p className="font-medium text-foreground">{hubRoleLabel(hub.roles)}</p>
        {hub.legs.slice(0, 3).map((leg, index) => (
          <p key={`${leg.from}-${leg.to}-${index}`} className="truncate">
            {leg.from} → {leg.to}
            {leg.title ? ` · ${leg.title}` : ""}
            {leg.schedule ? ` (${leg.schedule})` : ""}
          </p>
        ))}
      </div>
    </div>
  );
}

interface MapLegendBarProps {
  modes: TravelMode[];
  hasHotel: boolean;
  hasAttraction: boolean;
  geojson: PlanGeoJSON;
}

export function MapLegendBar({ modes, hasHotel, hasAttraction, geojson }: MapLegendBarProps) {
  const uniqueModes = [...new Set(modes)];
  if (uniqueModes.length === 0 && !hasHotel && !hasAttraction) return null;

  return (
    <div className="pointer-events-auto absolute right-2.5 bottom-2.5 left-2.5 z-10 flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-2 rounded-full border bg-card/92 px-2.5 py-1 text-xs font-medium shadow-xs backdrop-blur-xs">
        {uniqueModes.includes("PLANE") ? (
          <span className="inline-flex items-center gap-1">
            <span aria-hidden="true" className="h-0 w-3 border-t-2 border-dashed border-primary" />
            <KindIcon kind="flights" size={13} className="text-primary" />
            Pesawat · Bandara
          </span>
        ) : null}
        {uniqueModes.includes("TRAIN") ? (
          <span className="inline-flex items-center gap-1">
            <span aria-hidden="true" className="h-0.5 w-3 rounded-full bg-primary" />
            <KindIcon kind="trains" size={13} className="text-primary" />
            Kereta · Stasiun
          </span>
        ) : null}
        {uniqueModes.includes("BUS") ? (
          <span className="inline-flex items-center gap-1">
            <span aria-hidden="true" className="h-0 w-3 border-t-2 border-dotted border-teal-700" />
            <KindIcon kind="buses" size={13} className="text-teal-700" />
            Bus · Terminal
          </span>
        ) : null}
        {hasHotel ? (
          <span className="inline-flex items-center gap-1">
            <KindIcon kind="hotels" size={13} className="text-foreground" />
            Hotel
          </span>
        ) : null}
        {hasAttraction ? (
          <span className="inline-flex items-center gap-1">
            <KindIcon kind="attractions" size={13} className="text-emerald-600" />
            Wisata
          </span>
        ) : null}
      </div>

      <a
        href={geojsonIoUrl(geojson)}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-full border bg-card/92 px-2.5 py-1 text-xs font-semibold text-primary shadow-xs backdrop-blur-xs hover:bg-secondary"
      >
        geojson.io
      </a>
    </div>
  );
}
