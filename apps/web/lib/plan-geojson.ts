// Generator data peta dan GeoJSON (RFC 7946) untuk rute, marker stasiun/bandara/terminal, dan pesanan rencana.
import type { City, PlanItem } from "@buywaee/contracts";
import { itemName, itemSchedule, itemTypeLabel } from "@/lib/format";
import { legEndpointCoord, resolveHubInfo, resolveItemCoord, type HubKindLabel, type LngLat } from "@/lib/place-coords";
import type { MapLeg } from "@/lib/plan-route";
import type { TravelMode } from "@/lib/stations";

export type { LngLat };
export type MapBounds = [sw: LngLat, ne: LngLat];

export interface MapRouteArc {
  id: string;
  from: string;
  to: string;
  mode: TravelMode;
  tone: MapLeg["tone"];
  label: string;
  coordinates: LngLat[];
  midpoint: LngLat;
  item?: PlanItem;
}

export interface MapHubLeg {
  from: string;
  to: string;
  label: string;
  title?: string;
  schedule?: string;
}

export interface MapHubMarker {
  id: string; // "hub-<cityId>-<mode>"
  cityId: string;
  city: string;
  mode: TravelMode;
  kindLabel: HubKindLabel;
  name: string;
  code: string | null;
  coord: LngLat;
  roles: ("DEPARTURE" | "ARRIVAL")[];
  legs: MapHubLeg[];
}

export interface MapPlaceMarker {
  id: string;
  itemType: PlanItem["type"];
  mode: TravelMode | null;
  title: string;
  subtitle: string;
  city: string;
  fromCity: string | null;
  schedule: string;
  price: number;
  status: PlanItem["status"];
  coord: LngLat;
  order: number;
}

export interface MapCityPin {
  id: string;
  name: string;
  code: string;
  coord: LngLat;
  isOnRoute: boolean;
  order: number;
}

export type PlanGeoJSONFeature =
  | {
      type: "Feature";
      geometry: { type: "LineString"; coordinates: LngLat[] };
      properties: {
        kind: "leg";
        id: string;
        from: string;
        to: string;
        mode: TravelMode;
        tone: MapLeg["tone"];
        label: string;
        stroke: string;
        "stroke-width": number;
      };
    }
  | {
      type: "Feature";
      geometry: { type: "Point"; coordinates: LngLat };
      properties: {
        kind: "hub";
        hubId: string;
        mode: TravelMode;
        kindLabel: HubKindLabel;
        title: string;
        code: string | null;
        city: string;
        "marker-color": string;
      };
    }
  | {
      type: "Feature";
      geometry: { type: "Point"; coordinates: LngLat };
      properties: {
        kind: "item";
        itemId: string;
        itemType: PlanItem["type"];
        mode: TravelMode | null;
        title: string;
        description: string;
        city: string;
        status: PlanItem["status"];
        "marker-color": string;
      };
    }
  | {
      type: "Feature";
      geometry: { type: "Point"; coordinates: LngLat };
      properties: {
        kind: "city";
        name: string;
        code: string;
        order: number;
      };
    };

export interface PlanGeoJSON {
  type: "FeatureCollection";
  features: PlanGeoJSONFeature[];
}

export interface PlanMapData {
  geojson: PlanGeoJSON;
  arcs: MapRouteArc[];
  hubs: MapHubMarker[];
  markers: MapPlaceMarker[];
  cityPins: MapCityPin[];
  bounds: MapBounds;
}

export const INDONESIA_BOUNDS: MapBounds = [
  [94.8, -11.2],
  [141.2, 6.2],
];

const ARC_BEND: Record<TravelMode, number> = {
  PLANE: 0.22,
  TRAIN: 0.12,
  BUS: 0.08,
};

function legStrokeColor(mode: TravelMode, tone: MapLeg["tone"]): string {
  if (tone === "canceled") return "#b42318";
  if (mode === "BUS") return tone === "soft" ? "#5eead4" : "#0f766e";
  return tone === "soft" ? "#62a8fa" : "#0064e0";
}

function hubMarkerColor(mode: TravelMode): string {
  return mode === "BUS" ? "#0f766e" : "#0064e0";
}

function markerColor(itemType: PlanItem["type"], status: PlanItem["status"]): string {
  if (status === "DISRUPTED") return "#b42318";
  if (status === "AFFECTED") return "#8a4b00";
  if (itemType === "HOTEL") return "#1c2b33";
  if (itemType === "ATTRACTION") return "#059669";
  return "#0064e0";
}

// Lengkungan Bezier kuadratik ke kiri arah perjalanan supaya pergi dan pulang terpisah jelas
export function curvedArc(from: LngLat, to: LngLat, bend: number, steps = 28): { coordinates: LngLat[]; midpoint: LngLat } {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const control: LngLat = [(from[0] + to[0]) / 2 + dy * bend, (from[1] + to[1]) / 2 - dx * bend];

  const coordinates: LngLat[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const inv = 1 - t;
    coordinates.push([
      inv * inv * from[0] + 2 * inv * t * control[0] + t * t * to[0],
      inv * inv * from[1] + 2 * inv * t * control[1] + t * t * to[1],
    ]);
  }
  const midpoint: LngLat = [
    0.25 * from[0] + 0.5 * control[0] + 0.25 * to[0],
    0.25 * from[1] + 0.5 * control[1] + 0.25 * to[1],
  ];
  return { coordinates, midpoint };
}

// Sebarkan marker yang berhimpit di sekitar titik yang sama supaya semua pin tetap bisa diklik
export function spreadOverlappingCoords<T extends { coord: LngLat }>(
  items: T[],
  minDistance = 0.012,
  radius = 0.02,
): T[] {
  const groups: number[][] = [];
  for (let i = 0; i < items.length; i++) {
    const [lng, lat] = items[i].coord;
    const match = groups.find((indices) => {
      const [baseLng, baseLat] = items[indices[0]].coord;
      return Math.hypot(lng - baseLng, lat - baseLat) < minDistance;
    });
    if (match) match.push(i);
    else groups.push([i]);
  }

  const placed = items.map((item) => ({ ...item, coord: [...item.coord] as LngLat }));
  for (const group of groups) {
    if (group.length < 2) continue;
    const [centerLng, centerLat] = items[group[0]].coord;
    group.forEach((index, pos) => {
      const angle = (pos / group.length) * Math.PI * 2 - Math.PI / 2;
      placed[index].coord = [centerLng + Math.cos(angle) * radius, centerLat + Math.sin(angle) * radius];
    });
  }
  return placed;
}

function computeBounds(points: LngLat[]): MapBounds {
  if (points.length === 0) return INDONESIA_BOUNDS;
  let minLng = Infinity;
  let maxLng = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;
  for (const [lng, lat] of points) {
    if (lng < minLng) minLng = lng;
    if (lng > maxLng) maxLng = lng;
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
  }
  const minSpan = 0.16;
  const lngPad = Math.max(0, (minSpan - (maxLng - minLng)) / 2);
  const latPad = Math.max(0, (minSpan - (maxLat - minLat)) / 2);
  return [
    [minLng - lngPad, minLat - latPad],
    [maxLng + lngPad, maxLat + latPad],
  ];
}

export function buildPlanMapData({
  cities,
  route,
  legs = [],
  items = [],
}: {
  cities: City[];
  route: string[];
  legs?: MapLeg[];
  items?: PlanItem[];
}): PlanMapData {
  const byName = new Map(cities.map((city) => [city.name, city]));
  const uniqueRoute = [...new Set(route)].flatMap((name) => byName.get(name) ?? []);
  const sortedItems = [...items].sort((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt));

  const arcs: MapRouteArc[] = legs.flatMap((leg, index) => {
    const fromCity = byName.get(leg.from);
    const toCity = byName.get(leg.to);
    if (!fromCity || !toCity) return [];
    const bend = ARC_BEND[leg.mode] + (leg.tone === "canceled" ? 0.08 : 0);
    const { coordinates, midpoint } = curvedArc(
      legEndpointCoord(fromCity, leg.mode),
      legEndpointCoord(toCity, leg.mode),
      bend,
    );
    const matched = sortedItems.find(
      (item) =>
        item.type === "TRANSPORT" &&
        item.fromCity === leg.from &&
        item.city === leg.to &&
        (item.mode ?? "TRAIN") === leg.mode &&
        (leg.tone === "canceled" ? item.status === "DISRUPTED" : item.status !== "REPLACED" && item.status !== "CANCELED"),
    );
    return [
      {
        id: `leg-${index}-${fromCity.id}-${toCity.id}-${leg.mode}`,
        from: leg.from,
        to: leg.to,
        mode: leg.mode,
        tone: leg.tone,
        label: leg.label,
        coordinates,
        midpoint,
        item: matched,
      },
    ];
  });

  // Kumpulkan marker stasiun, bandara, atau terminal dari semua ruas perjalanan tanpa duplikasi
  const hubMap = new Map<string, MapHubMarker>();
  const registerHub = (city: City, arc: MapRouteArc, role: "DEPARTURE" | "ARRIVAL") => {
    const id = `hub-${city.id}-${arc.mode}`;
    const existing = hubMap.get(id);
    const legSummary: MapHubLeg = {
      from: arc.from,
      to: arc.to,
      label: arc.label,
      ...(arc.item ? { title: itemName(arc.item), schedule: itemSchedule(arc.item) } : {}),
    };
    if (existing) {
      if (!existing.roles.includes(role)) existing.roles.push(role);
      if (!existing.legs.some((leg) => leg.from === legSummary.from && leg.to === legSummary.to && leg.title === legSummary.title)) {
        existing.legs.push(legSummary);
      }
      return;
    }
    const info = resolveHubInfo(city, arc.mode);
    hubMap.set(id, {
      id,
      cityId: city.id,
      city: city.name,
      mode: arc.mode,
      kindLabel: info.kindLabel,
      name: info.name,
      code: info.code,
      coord: info.coord,
      roles: [role],
      legs: [legSummary],
    });
  };
  for (const arc of arcs) {
    const fromCity = byName.get(arc.from);
    const toCity = byName.get(arc.to);
    if (fromCity) registerHub(fromCity, arc, "DEPARTURE");
    if (toCity) registerHub(toCity, arc, "ARRIVAL");
  }
  const hubs = spreadOverlappingCoords([...hubMap.values()], 0.008, 0.018);

  const rawMarkers: MapPlaceMarker[] = sortedItems.flatMap((item, index) => {
    const city = byName.get(item.city);
    if (!city) return [];
    return [
      {
        id: item.id,
        itemType: item.type,
        mode: item.mode,
        title: itemName(item),
        subtitle: item.type === "TRANSPORT" ? `${itemTypeLabel(item)} ke ${item.city}` : `${itemTypeLabel(item)} di ${item.city}`,
        city: item.city,
        fromCity: item.fromCity,
        schedule: itemSchedule(item),
        price: item.price,
        status: item.status,
        coord: resolveItemCoord(item, city),
        order: index + 1,
      },
    ];
  });

  const spreadMarkers = spreadOverlappingCoords(rawMarkers, 0.012, 0.022);
  // Geser halus marker hotel/wisata yang berhimpit dengan titik kota atau marker stasiun/bandara
  const markers = spreadMarkers.map((marker) => {
    if (marker.itemType === "TRANSPORT") return marker;
    const city = byName.get(marker.city);
    if (!city) return marker;
    const hitsCity = Math.hypot(marker.coord[0] - city.longitude, marker.coord[1] - city.latitude) < 0.008;
    const hitsHub = hubs.some(
      (hub) => hub.cityId === city.id && Math.hypot(marker.coord[0] - hub.coord[0], marker.coord[1] - hub.coord[1]) < 0.01,
    );
    if (hitsCity || hitsHub) {
      return { ...marker, coord: [marker.coord[0] + 0.016, marker.coord[1] - 0.014] as LngLat };
    }
    return marker;
  });

  const cityPins: MapCityPin[] =
    uniqueRoute.length > 0
      ? uniqueRoute.map((city, index) => ({
          id: city.id,
          name: city.name,
          code: city.code,
          coord: [city.longitude, city.latitude],
          isOnRoute: true,
          order: index + 1,
        }))
      : cities.map((city, index) => ({
          id: city.id,
          name: city.name,
          code: city.code,
          coord: [city.longitude, city.latitude],
          isOnRoute: false,
          order: index + 1,
        }));

  const features: PlanGeoJSONFeature[] = [
    ...arcs.map<PlanGeoJSONFeature>((arc) => ({
      type: "Feature",
      geometry: { type: "LineString", coordinates: arc.coordinates },
      properties: {
        kind: "leg",
        id: arc.id,
        from: arc.from,
        to: arc.to,
        mode: arc.mode,
        tone: arc.tone,
        label: arc.label,
        stroke: legStrokeColor(arc.mode, arc.tone),
        "stroke-width": arc.tone === "soft" ? 3 : 4,
      },
    })),
    ...hubs.map<PlanGeoJSONFeature>((hub) => ({
      type: "Feature",
      geometry: { type: "Point", coordinates: hub.coord },
      properties: {
        kind: "hub",
        hubId: hub.id,
        mode: hub.mode,
        kindLabel: hub.kindLabel,
        title: hub.name,
        code: hub.code,
        city: hub.city,
        "marker-color": hubMarkerColor(hub.mode),
      },
    })),
    ...markers.map<PlanGeoJSONFeature>((marker) => ({
      type: "Feature",
      geometry: { type: "Point", coordinates: marker.coord },
      properties: {
        kind: "item",
        itemId: marker.id,
        itemType: marker.itemType,
        mode: marker.mode,
        title: marker.title,
        description: marker.schedule,
        city: marker.city,
        status: marker.status,
        "marker-color": markerColor(marker.itemType, marker.status),
      },
    })),
    ...(uniqueRoute.length > 0
      ? cityPins.map<PlanGeoJSONFeature>((pin) => ({
          type: "Feature",
          geometry: { type: "Point", coordinates: pin.coord },
          properties: {
            kind: "city",
            name: pin.name,
            code: pin.code,
            order: pin.order,
          },
        }))
      : []),
  ];

  const boundsPoints: LngLat[] =
    uniqueRoute.length > 0 || markers.length > 0 || hubs.length > 0
      ? [
          ...(uniqueRoute.length > 0 ? cityPins.map((pin) => pin.coord) : []),
          ...arcs.flatMap((arc) => arc.coordinates),
          ...hubs.map((hub) => hub.coord),
          ...markers.map((marker) => marker.coord),
        ]
      : [];

  return {
    geojson: { type: "FeatureCollection", features },
    arcs,
    hubs,
    markers,
    cityPins,
    bounds: computeBounds(boundsPoints),
  };
}

export function geojsonIoUrl(geojson: PlanGeoJSON): string {
  return `https://geojson.io/#data=data:application/json,${encodeURIComponent(JSON.stringify(geojson))}`;
}
