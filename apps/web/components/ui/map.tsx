// Komponen peta interaktif bergaya mapcn berbasis MapLibre GL v5 dengan tile CARTO Positron tanpa API key.
"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import type { GeoJSONSource, Map as MapLibreMap, Marker } from "maplibre-gl";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { LocateIcon, MinusIcon, PlusIcon } from "@/components/ui/icons";
import type { MapBounds, PlanGeoJSON } from "@/lib/plan-geojson";
import { cn } from "@/lib/utils";

type MapLibreModule = typeof import("maplibre-gl");
export type MapPadding = number | { top: number; bottom: number; left: number; right: number };

const CARTO_POSITRON_STYLE = "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";
const ROUTE_SOURCE_ID = "travelwaee-routes";
const ROUTE_LAYERS = ["routes-casing", "routes-train", "routes-plane", "routes-bus", "routes-canceled"] as const;
const EMPTY_GEOJSON: PlanGeoJSON = { type: "FeatureCollection", features: [] };
const LOAD_TIMEOUT_MS = 12_000;

interface MapContextValue {
  map: MapLibreMap | null;
  maplibregl: MapLibreModule | null;
  loaded: boolean;
  bounds?: MapBounds;
  fitPadding: MapPadding;
  maxZoom: number;
}

const MapContext = createContext<MapContextValue | null>(null);

export function useMap(): MapContextValue {
  const ctx = useContext(MapContext);
  if (!ctx) throw new Error("useMap harus dipakai di dalam <MapView>");
  return ctx;
}

function hasWebGL(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

interface MapViewProps {
  bounds?: MapBounds;
  fitPadding?: MapPadding;
  maxZoom?: number;
  interactive?: boolean;
  fallback?: ReactNode;
  onError?: () => void;
  onMapClick?: () => void;
  className?: string;
  ariaLabel?: string;
  children?: ReactNode;
}

export function MapView({
  bounds,
  fitPadding = 38,
  maxZoom = 12,
  interactive = true,
  fallback,
  onError,
  onMapClick,
  className,
  ariaLabel = "Peta interaktif",
  children,
}: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const onErrorRef = useRef(onError);
  const onMapClickRef = useRef(onMapClick);
  const boundsRef = useRef(bounds);
  const paddingRef = useRef<MapPadding>(fitPadding);
  const maxZoomRef = useRef(maxZoom);
  const hasFittedRef = useRef(false);
  const wasZeroRef = useRef(false);

  const [state, setState] = useState<{ map: MapLibreMap | null; maplibregl: MapLibreModule | null }>({
    map: null,
    maplibregl: null,
  });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    onErrorRef.current = onError;
    onMapClickRef.current = onMapClick;
    boundsRef.current = bounds;
    paddingRef.current = fitPadding;
    maxZoomRef.current = maxZoom;
  }, [onError, onMapClick, bounds, fitPadding, maxZoom]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (!hasWebGL()) {
      const id = window.setTimeout(() => onErrorRef.current?.(), 0);
      return () => window.clearTimeout(id);
    }

    wasZeroRef.current = container.clientWidth === 0 || container.clientHeight === 0;
    let disposed = false;
    let instance: MapLibreMap | null = null;
    let isLoaded = false;

    const loadTimer = window.setTimeout(() => {
      if (!disposed && !isLoaded) onErrorRef.current?.();
    }, LOAD_TIMEOUT_MS);

    const init = async () => {
      try {
        const mod = await import("maplibre-gl");
        const maplibregl = (
          "default" in mod && mod.default ? mod.default : mod
        ) as MapLibreModule;
        if (disposed || !containerRef.current) return;

        const created = new maplibregl.Map({
          container: containerRef.current,
          style: CARTO_POSITRON_STYLE,
          center: [117.5, -2.5],
          zoom: 3.4,
          interactive,
          attributionControl: false,
        });
        created.addControl(new maplibregl.AttributionControl({ compact: true }), "top-left");
        instance = created;

        created.on("click", () => {
          onMapClickRef.current?.();
        });

        created.on("load", () => {
          if (disposed) return;
          isLoaded = true;
          window.clearTimeout(loadTimer);
          const initialBounds = boundsRef.current;
          if (initialBounds && container.clientWidth > 0 && container.clientHeight > 0) {
            created.fitBounds(initialBounds, { padding: paddingRef.current, maxZoom: maxZoomRef.current, duration: 0 });
            hasFittedRef.current = true;
          }
          setLoaded(true);
        });

        created.on("error", (event) => {
          if (disposed || isLoaded) return;
          const message = event.error?.message ?? "";
          const name = event.error?.name ?? "";
          if (/abort|cancel/i.test(`${name} ${message}`)) return;
          window.clearTimeout(loadTimer);
          onErrorRef.current?.();
        });

        setState({ map: created, maplibregl });
      } catch {
        window.clearTimeout(loadTimer);
        if (!disposed) onErrorRef.current?.();
      }
    };

    void init();

    const observer = new ResizeObserver(() => {
      if (!instance) return;
      const isZero = container.clientWidth === 0 || container.clientHeight === 0;
      const becameVisible = wasZeroRef.current && !isZero;
      wasZeroRef.current = isZero;
      if (isZero) return;

      instance.resize();
      const targetBounds = boundsRef.current;
      if (isLoaded && targetBounds && (!hasFittedRef.current || becameVisible)) {
        instance.fitBounds(targetBounds, { padding: paddingRef.current, maxZoom: maxZoomRef.current, duration: 0 });
        hasFittedRef.current = true;
      }
    });
    observer.observe(container);

    return () => {
      disposed = true;
      window.clearTimeout(loadTimer);
      observer.disconnect();
      hasFittedRef.current = false;
      setLoaded(false);
      setState({ map: null, maplibregl: null });
      instance?.remove();
    };
  }, [interactive]);

  const boundsKey = bounds ? bounds.flat().join(",") : "";
  const paddingKey =
    typeof fitPadding === "number"
      ? String(fitPadding)
      : `${fitPadding.top},${fitPadding.right},${fitPadding.bottom},${fitPadding.left}`;

  useEffect(() => {
    const container = containerRef.current;
    if (!state.map || !loaded || !bounds || !container) return;
    if (container.clientWidth === 0 || container.clientHeight === 0) return;
    state.map.fitBounds(bounds, {
      padding: fitPadding,
      maxZoom,
      duration: hasFittedRef.current ? 450 : 0,
    });
    hasFittedRef.current = true;
    // Key primitif menjaga re-fit hanya berjalan saat nilai batas atau padding benar-benar berubah
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.map, loaded, boundsKey, paddingKey, maxZoom]);

  return (
    <MapContext.Provider value={{ map: state.map, maplibregl: state.maplibregl, loaded, bounds, fitPadding, maxZoom }}>
      <div role="region" aria-label={ariaLabel} className={cn("relative overflow-hidden bg-sea", className)}>
        {!loaded && fallback ? (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
            {fallback}
          </div>
        ) : null}
        <div ref={containerRef} className="relative z-1 size-full" />
        {children}
      </div>
    </MapContext.Provider>
  );
}

interface MapControlsProps {
  extra?: ReactNode;
  className?: string;
}

export function MapControls({ extra, className }: MapControlsProps) {
  const { map, bounds, fitPadding, maxZoom } = useMap();

  const btnClass =
    "flex size-8 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-muted disabled:opacity-40";

  return (
    <div
      className={cn(
        "pointer-events-auto absolute top-2.5 right-2.5 z-10 flex flex-row gap-0.5 rounded-xl border bg-card/95 p-1 shadow-sm backdrop-blur-xs",
        className,
      )}
    >
      <button
        type="button"
        aria-label="Perbesar tampilan peta"
        disabled={!map}
        onClick={(event) => {
          event.stopPropagation();
          map?.zoomIn({ duration: 220 });
        }}
        className={btnClass}
      >
        <PlusIcon size={16} />
      </button>
      <button
        type="button"
        aria-label="Perkecil tampilan peta"
        disabled={!map}
        onClick={(event) => {
          event.stopPropagation();
          map?.zoomOut({ duration: 220 });
        }}
        className={btnClass}
      >
        <MinusIcon size={16} />
      </button>
      {bounds ? (
        <button
          type="button"
          aria-label="Pusatkan ke rute"
          disabled={!map}
          onClick={(event) => {
            event.stopPropagation();
            map?.fitBounds(bounds, { padding: fitPadding, maxZoom, duration: 400 });
          }}
          className={btnClass}
        >
          <LocateIcon size={16} />
        </button>
      ) : null}
      {extra}
    </div>
  );
}

export function MapRouteLayer({ data }: { data: PlanGeoJSON }) {
  const { map, loaded } = useMap();

  useEffect(() => {
    if (!map || !loaded) return;

    if (!map.getSource(ROUTE_SOURCE_ID)) {
      map.addSource(ROUTE_SOURCE_ID, { type: "geojson", data: EMPTY_GEOJSON });
    }

    if (!map.getLayer("routes-casing")) {
      map.addLayer({
        id: "routes-casing",
        type: "line",
        source: ROUTE_SOURCE_ID,
        filter: ["all", ["==", ["get", "kind"], "leg"], ["!=", ["get", "tone"], "canceled"]],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": "#ffffff", "line-width": 6, "line-opacity": 0.85 },
      });
    }

    if (!map.getLayer("routes-train")) {
      map.addLayer({
        id: "routes-train",
        type: "line",
        source: ROUTE_SOURCE_ID,
        filter: ["all", ["==", ["get", "kind"], "leg"], ["==", ["get", "mode"], "TRAIN"], ["!=", ["get", "tone"], "canceled"]],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": ["case", ["==", ["get", "tone"], "soft"], "#62a8fa", "#0064e0"],
          "line-width": ["case", ["==", ["get", "tone"], "soft"], 3.5, 4.5],
        },
      });
    }

    if (!map.getLayer("routes-plane")) {
      map.addLayer({
        id: "routes-plane",
        type: "line",
        source: ROUTE_SOURCE_ID,
        filter: ["all", ["==", ["get", "kind"], "leg"], ["==", ["get", "mode"], "PLANE"], ["!=", ["get", "tone"], "canceled"]],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": ["case", ["==", ["get", "tone"], "soft"], "#62a8fa", "#0064e0"],
          "line-width": ["case", ["==", ["get", "tone"], "soft"], 3, 3.5],
          "line-dasharray": [3, 2.5],
        },
      });
    }

    if (!map.getLayer("routes-bus")) {
      map.addLayer({
        id: "routes-bus",
        type: "line",
        source: ROUTE_SOURCE_ID,
        filter: ["all", ["==", ["get", "kind"], "leg"], ["==", ["get", "mode"], "BUS"], ["!=", ["get", "tone"], "canceled"]],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": ["case", ["==", ["get", "tone"], "soft"], "#5eead4", "#0f766e"],
          "line-width": 3.5,
          "line-dasharray": [1.5, 1.5],
        },
      });
    }

    if (!map.getLayer("routes-canceled")) {
      map.addLayer({
        id: "routes-canceled",
        type: "line",
        source: ROUTE_SOURCE_ID,
        filter: ["all", ["==", ["get", "kind"], "leg"], ["==", ["get", "tone"], "canceled"]],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": "#b42318", "line-width": 3, "line-dasharray": [2, 2.5] },
      });
    }

    return () => {
      try {
        if (!map.getStyle()) return;
        for (const id of ROUTE_LAYERS) {
          if (map.getLayer(id)) map.removeLayer(id);
        }
        if (map.getSource(ROUTE_SOURCE_ID)) map.removeSource(ROUTE_SOURCE_ID);
      } catch {
        // Peta sudah dibersihkan sebelum cleanup effect berjalan
      }
    };
  }, [map, loaded]);

  const dataKey = JSON.stringify(data.features);
  useEffect(() => {
    if (!map || !loaded) return;
    const source = map.getSource(ROUTE_SOURCE_ID) as GeoJSONSource | undefined;
    source?.setData(data);
    // dataKey memastikan setData hanya berjalan saat isi fitur GeoJSON berubah
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, loaded, dataKey]);

  return null;
}

interface MapMarkerProps {
  longitude: number;
  latitude: number;
  anchor?: "center" | "bottom";
  zIndex?: number;
  children: ReactNode;
}

export function MapMarker({ longitude, latitude, anchor = "center", zIndex, children }: MapMarkerProps) {
  const { map, maplibregl } = useMap();
  const [element] = useState<HTMLDivElement | null>(() =>
    typeof document === "undefined" ? null : document.createElement("div"),
  );
  const markerRef = useRef<Marker | null>(null);
  const coordsRef = useRef<[number, number]>([longitude, latitude]);
  const zIndexRef = useRef<number | undefined>(zIndex);

  useEffect(() => {
    if (!map || !maplibregl || !element) return;
    const marker = new maplibregl.Marker({ element, anchor }).setLngLat(coordsRef.current).addTo(map);
    if (zIndexRef.current !== undefined) marker.getElement().style.zIndex = String(zIndexRef.current);
    markerRef.current = marker;

    return () => {
      marker.remove();
      markerRef.current = null;
    };
  }, [map, maplibregl, element, anchor]);

  useEffect(() => {
    coordsRef.current = [longitude, latitude];
    markerRef.current?.setLngLat([longitude, latitude]);
  }, [longitude, latitude]);

  useEffect(() => {
    zIndexRef.current = zIndex;
    if (markerRef.current && zIndex !== undefined) {
      markerRef.current.getElement().style.zIndex = String(zIndex);
    }
  }, [zIndex]);

  if (!element) return null;
  return createPortal(children, element);
}
