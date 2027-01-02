// Peta rute interaktif berbasis mapcn/MapLibre GL dengan garis moda, marker stasiun/bandara, dan cadangan SVG.
"use client";

import type { PlanItem } from "@buywaee/contracts";
import { useMemo, useState } from "react";
import { KindIcon } from "@/components/search/kind-icon";
import { MapHubPopup, MapItemPopup, MapLegendBar, markerKind, markerToneClass } from "@/components/trip/map-item-popup";
import { RouteMapSvg } from "@/components/trip/route-map-svg";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ExpandIcon } from "@/components/ui/icons";
import { MapControls, MapMarker, MapRouteLayer, MapView } from "@/components/ui/map";
import { useSession } from "@/hooks/use-session";
import { MODE_KIND } from "@/lib/catalog-kinds";
import { buildPlanMapData } from "@/lib/plan-geojson";
import type { MapLeg } from "@/lib/plan-route";
import { cn } from "@/lib/utils";

type SelectedMapEntity = { type: "item" | "hub"; id: string } | null;

interface RouteMapProps {
  cities: string[]; // nama kota berurutan; kosong berarti seluruh Indonesia
  legs?: MapLeg[];
  items?: PlanItem[]; // pesanan rencana: pesawat, kereta, bus, hotel, wisata
  highlight?: string; // kota yang disorot saat belum ada rute
  onPickCity?: (name: string) => void; // klik kota di peta saat belum ada rute
  expandable?: boolean;
  className?: string;
}

export function RouteMap({
  cities: names,
  legs = [],
  items = [],
  highlight,
  onPickCity,
  expandable = true,
  className,
}: RouteMapProps) {
  const { cities } = useSession();
  const [useFallback, setUseFallback] = useState(false);
  const [selectedKey, setSelectedKey] = useState<SelectedMapEntity>(null);
  const [expanded, setExpanded] = useState(false);

  const data = useMemo(
    () => buildPlanMapData({ cities, route: names, legs, items }),
    [cities, names, legs, items],
  );

  const arcItemIds = useMemo(
    () => new Set(data.arcs.flatMap((arc) => (arc.item ? [arc.item.id] : []))),
    [data.arcs],
  );

  // Hindari duplikasi pin transportasi yang sudah diwakili lencana pada garis ruas
  const placeMarkers = useMemo(
    () => data.markers.filter((marker) => marker.itemType !== "TRANSPORT" || !arcItemIds.has(marker.id)),
    [data.markers, arcItemIds],
  );

  const selectedItem = useMemo(
    () => (selectedKey?.type === "item" ? data.markers.find((marker) => marker.id === selectedKey.id) ?? null : null),
    [data.markers, selectedKey],
  );

  const selectedHub = useMemo(
    () => (selectedKey?.type === "hub" ? data.hubs.find((hub) => hub.id === selectedKey.id) ?? null : null),
    [data.hubs, selectedKey],
  );

  if (useFallback) {
    return <RouteMapSvg cities={names} legs={legs} highlight={highlight} className={className} />;
  }

  const label = names.length ? `Peta rute ${names.join(", ")}` : "Peta 19 kota tujuan di Indonesia";
  const hasRoute = names.length > 0;
  const hasHotel = data.markers.some((marker) => marker.itemType === "HOTEL");
  const hasAttraction = data.markers.some((marker) => marker.itemType === "ATTRACTION");
  const hasBottomBar = data.arcs.length > 0 || data.hubs.length > 0 || data.markers.length > 0;
  const fitPadding = expandable
    ? { top: 44, bottom: hasBottomBar ? 54 : 28, left: 32, right: 32 }
    : { top: 64, bottom: 72, left: 60, right: 60 };

  return (
    <>
      <MapView
        bounds={data.bounds}
        fitPadding={fitPadding}
        maxZoom={hasRoute ? 12 : 6}
        fallback={<RouteMapSvg cities={names} legs={legs} highlight={highlight} className="size-full" />}
        onError={() => setUseFallback(true)}
        onMapClick={() => setSelectedKey(null)}
        ariaLabel={label}
        className={className}
      >
        <MapRouteLayer data={data.geojson} />

        {data.cityPins.map((pin) => {
          const isHighlighted = pin.name === highlight;
          if (!pin.isOnRoute) {
            return (
              <MapMarker key={pin.id} longitude={pin.coord[0]} latitude={pin.coord[1]} zIndex={isHighlighted ? 8 : 2}>
                <button
                  type="button"
                  aria-label={`Pilih ${pin.name}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    onPickCity?.(pin.name);
                  }}
                  className="group relative flex flex-col items-center focus:outline-none"
                >
                  {isHighlighted ? (
                    <span className="absolute bottom-3.5 rounded-full bg-background px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-foreground shadow-sm">
                      {pin.name}
                    </span>
                  ) : null}
                  <span
                    className={cn(
                      "block rounded-full border-2 bg-background transition-transform group-hover:scale-125",
                      isHighlighted ? "size-4 border-primary shadow-sm" : "size-2.5 border-route-soft hover:border-primary",
                    )}
                  />
                </button>
              </MapMarker>
            );
          }

          const hasNearbyHub = data.hubs.some(
            (hub) => hub.cityId === pin.id && Math.hypot(hub.coord[0] - pin.coord[0], hub.coord[1] - pin.coord[1]) < 0.03,
          );

          return (
            <MapMarker key={pin.id} longitude={pin.coord[0]} latitude={pin.coord[1]} zIndex={4}>
              <div className="pointer-events-none relative flex flex-col items-center">
                <span
                  className={cn(
                    "absolute rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap shadow-[0_3px_10px_-4px_rgba(28,43,51,0.45)]",
                    hasNearbyHub ? "top-3.5" : "bottom-3",
                    pin.order === 1 ? "bg-background text-foreground" : "bg-primary text-primary-foreground",
                  )}
                >
                  {pin.name}
                </span>
                {hasNearbyHub ? null : <span className="size-3 rounded-full border-2 border-primary bg-background" />}
              </div>
            </MapMarker>
          );
        })}

        {data.hubs.map((hub) => {
          const isSelected = selectedHub?.id === hub.id;
          const badgeText = hub.code ?? hub.kindLabel.slice(0, 4);
          return (
            <MapMarker key={hub.id} longitude={hub.coord[0]} latitude={hub.coord[1]} zIndex={isSelected ? 12 : 7}>
              <button
                type="button"
                aria-label={`${hub.kindLabel} ${hub.name}${hub.code ? ` (${hub.code})` : ""}, ${hub.city}`}
                aria-pressed={isSelected}
                onClick={(event) => {
                  event.stopPropagation();
                  setSelectedKey(isSelected ? null : { type: "hub", id: hub.id });
                }}
                className={cn(
                  "flex items-center gap-1 rounded-lg border-2 border-background px-1.5 py-0.5 text-[11px] font-bold tracking-tight whitespace-nowrap text-white shadow-md transition-transform hover:scale-105",
                  hub.mode === "BUS" ? "bg-teal-700" : "bg-primary",
                  isSelected && "scale-110 ring-4 ring-ring/50",
                )}
              >
                <KindIcon kind={MODE_KIND[hub.mode]} size={12} />
                <span>{badgeText}</span>
              </button>
            </MapMarker>
          );
        })}

        {data.arcs.map((arc) => {
          const isCanceled = arc.tone === "canceled" || arc.item?.status === "DISRUPTED";
          const isAffected = arc.item?.status === "AFFECTED";
          const isSelected = arc.item ? selectedItem?.id === arc.item.id : false;
          const badgeContent = (
            <>
              <KindIcon
                kind={MODE_KIND[arc.mode]}
                size={14}
                className={
                  isCanceled
                    ? "text-destructive"
                    : isAffected
                      ? "text-warning"
                      : arc.mode === "BUS"
                        ? "text-teal-700"
                        : "text-primary"
                }
              />
              {!expandable && arc.label ? <span className="whitespace-nowrap">{arc.label}</span> : null}
            </>
          );
          const badgeClass = cn(
            "flex items-center gap-1 rounded-full border px-1.5 py-1 text-xs font-semibold shadow-sm backdrop-blur-xs transition-transform hover:scale-105",
            isCanceled
              ? "border-destructive bg-danger-soft text-destructive"
              : isAffected
                ? "border-warning bg-warning-soft text-warning"
                : "bg-card/95 text-foreground",
            isSelected && "scale-110 ring-4 ring-ring/50",
          );
          return (
            <MapMarker key={arc.id} longitude={arc.midpoint[0]} latitude={arc.midpoint[1]} zIndex={isSelected ? 11 : 5}>
              {arc.item ? (
                <button
                  type="button"
                  aria-label={`Lihat detail ${arc.from} ke ${arc.to}`}
                  aria-pressed={isSelected}
                  onClick={(event) => {
                    event.stopPropagation();
                    setSelectedKey(isSelected ? null : { type: "item", id: arc.item!.id });
                  }}
                  className={badgeClass}
                >
                  {badgeContent}
                </button>
              ) : (
                <span className={badgeClass}>{badgeContent}</span>
              )}
            </MapMarker>
          );
        })}

        {placeMarkers.map((marker) => {
          const isSelected = selectedItem?.id === marker.id;
          return (
            <MapMarker key={marker.id} longitude={marker.coord[0]} latitude={marker.coord[1]} zIndex={isSelected ? 12 : 6}>
              <button
                type="button"
                aria-label={`${marker.subtitle}: ${marker.title}`}
                aria-pressed={isSelected}
                onClick={(event) => {
                  event.stopPropagation();
                  setSelectedKey(isSelected ? null : { type: "item", id: marker.id });
                }}
                className={cn(
                  "flex size-7 items-center justify-center rounded-full shadow-md transition-transform hover:scale-110",
                  markerToneClass(marker),
                  isSelected && "scale-115 ring-4 ring-ring/50",
                )}
              >
                <KindIcon kind={markerKind(marker)} size={14} />
              </button>
            </MapMarker>
          );
        })}

        <MapControls
          extra={
            expandable ? (
              <button
                type="button"
                aria-label="Perbesar peta"
                onClick={(event) => {
                  event.stopPropagation();
                  setExpanded(true);
                }}
                className="flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
              >
                <ExpandIcon size={14} />
                <span>Detail</span>
              </button>
            ) : null
          }
        />

        {selectedHub ? (
          <MapHubPopup hub={selectedHub} onClose={() => setSelectedKey(null)} />
        ) : selectedItem ? (
          <MapItemPopup marker={selectedItem} onClose={() => setSelectedKey(null)} />
        ) : hasBottomBar ? (
          <MapLegendBar
            modes={data.arcs.map((arc) => arc.mode)}
            hasHotel={hasHotel}
            hasAttraction={hasAttraction}
            geojson={data.geojson}
          />
        ) : null}
      </MapView>

      {expandable ? (
        <Dialog open={expanded} onOpenChange={setExpanded}>
          <DialogContent className="p-5 sm:max-w-5xl">
            <DialogTitle>{names.length ? `Peta Rute: ${names.join(" → ")}` : "Peta 19 Kota Tujuan"}</DialogTitle>
            <DialogDescription>
              Klik marker stasiun, bandara, terminal, hotel, atau tempat wisata untuk melihat detailnya.
            </DialogDescription>
            <div className="mt-4">
              <RouteMap
                cities={names}
                legs={legs}
                items={items}
                highlight={highlight}
                onPickCity={(name) => {
                  setExpanded(false);
                  onPickCity?.(name);
                }}
                expandable={false}
                className="h-[68dvh] w-full rounded-2xl border"
              />
            </div>
          </DialogContent>
        </Dialog>
      ) : null}
    </>
  );
}
