// Pengujian generator data peta, lengkungan antar moda, sebaran marker, dan tautan geojson.io.
import type { City, PlanItem } from "@buywaee/contracts";
import { describe, expect, it } from "vitest";
import { AIRPORT_COORDS, ATTRACTION_COORDS, BUS_TERMINAL_COORDS, HOTEL_COORDS, resolveItemCoord, TRAIN_STATION_COORDS } from "@/lib/place-coords";
import { buildPlanMapData, curvedArc, geojsonIoUrl, INDONESIA_BOUNDS, spreadOverlappingCoords } from "@/lib/plan-geojson";
import { mapLegs } from "@/lib/plan-route";
import { formPreviewLegs, SAMPLE_FORM } from "@/lib/trip-form";
import { attractions as catalogAttractions } from "../../packages/db/data/attractions";
import { cities as catalogCities } from "../../packages/db/data/cities";
import { hotels as catalogHotels } from "../../packages/db/data/hotels";
import { stations as catalogStations } from "../../packages/db/data/stations";

const cities: City[] = [
  { id: "jakarta", name: "Jakarta", code: "JKT", province: "DKI Jakarta", island: "Jawa", utcOffset: 7, latitude: -6.1754, longitude: 106.8272 },
  { id: "yogyakarta", name: "Yogyakarta", code: "YOG", province: "DI Yogyakarta", island: "Jawa", utcOffset: 7, latitude: -7.7956, longitude: 110.3695 },
  { id: "surabaya", name: "Surabaya", code: "SUB", province: "Jawa Timur", island: "Jawa", utcOffset: 7, latitude: -7.2575, longitude: 112.7521 },
  { id: "malang", name: "Malang", code: "MLG", province: "Jawa Timur", island: "Jawa", utcOffset: 7, latitude: -7.9666, longitude: 112.6326 },
  { id: "denpasar", name: "Denpasar", code: "DPS", province: "Bali", island: "Bali & Nusa Tenggara", utcOffset: 8, latitude: -8.6705, longitude: 115.2126 },
];

const makeItem = (overrides: Partial<PlanItem>): PlanItem => ({
  id: "item-1",
  type: "TRANSPORT",
  refId: "trn-1",
  title: "KA 72 Jakarta–Yogyakarta",
  mode: "TRAIN",
  fromCity: "Jakarta",
  city: "Yogyakarta",
  startAt: "2027-02-05T08:00:00+07:00",
  endAt: "2027-02-05T15:00:00+07:00",
  quantity: 2,
  price: 500_000,
  status: "ACTIVE",
  statusReason: null,
  dependsOnItemId: null,
  bookingCode: null,
  ...overrides,
});

describe("curvedArc", () => {
  it("membuat lengkungan berbeda sisi untuk arah pergi dan pulang", () => {
    const a: [number, number] = [106.8272, -6.1754];
    const b: [number, number] = [110.3695, -7.7956];
    const out = curvedArc(a, b, 0.12);
    const back = curvedArc(b, a, 0.12);

    expect(out.coordinates[0]).toEqual(a);
    expect(out.coordinates[out.coordinates.length - 1]).toEqual(b);
    expect(out.midpoint).not.toEqual(back.midpoint);
    expect(out.coordinates.length).toBe(29);
  });
});

describe("spreadOverlappingCoords", () => {
  it("memisahkan marker yang berada pada koordinat identik", () => {
    const input = [
      { id: "a", coord: [110.3695, -7.7956] as [number, number] },
      { id: "b", coord: [110.3695, -7.7956] as [number, number] },
      { id: "c", coord: [110.3695, -7.7956] as [number, number] },
    ];
    const placed = spreadOverlappingCoords(input);
    const unique = new Set(placed.map(({ coord }) => `${coord[0].toFixed(5)},${coord[1].toFixed(5)}`));

    expect(unique.size).toBe(3);
  });
});

describe("sinkronisasi place-coords dengan katalog", () => {
  it("memuat koordinat [longitude, latitude] yang sama persis untuk 19 bandara, 78 hotel, dan 80 tempat wisata", () => {
    expect(Object.keys(AIRPORT_COORDS).sort()).toEqual(catalogCities.map(({ id }) => id).sort());
    expect(Object.keys(HOTEL_COORDS).sort()).toEqual(catalogHotels.map(({ slug }) => slug).sort());
    expect(Object.keys(ATTRACTION_COORDS).sort()).toEqual(catalogAttractions.map(({ id }) => id).sort());

    for (const station of catalogStations.filter(({ type }) => type === "PLANE")) {
      expect(AIRPORT_COORDS[station.cityId], station.id).toEqual([station.longitude, station.latitude]);
    }
    for (const hotel of catalogHotels) {
      expect(HOTEL_COORDS[hotel.slug], hotel.slug).toEqual([hotel.longitude, hotel.latitude]);
    }
    for (const attraction of catalogAttractions) {
      expect(ATTRACTION_COORDS[attraction.id], attraction.id).toEqual([attraction.longitude, attraction.latitude]);
    }

    const kupang: City = {
      id: "kupang",
      name: "Kupang",
      code: "KOE",
      province: "Nusa Tenggara Timur",
      island: "Bali & Nusa Tenggara",
      utcOffset: 8,
      latitude: -10.1772,
      longitude: 123.607,
    };
    expect(resolveItemCoord({ type: "HOTEL", refId: "room-aston-kupang-family", mode: null }, kupang)).toEqual([
      123.6164, -10.1457,
    ]);
    expect(resolveItemCoord({ type: "ATTRACTION", refId: "atr-gua-kristal", mode: null }, kupang)).toEqual([
      123.5106, -10.2246,
    ]);
  });
});

describe("formPreviewLegs", () => {
  it("memakai moda sebenarnya per ruas untuk mode multi-kota", () => {
    const legs = formPreviewLegs({ ...SAMPLE_FORM, type: "MULTI" });

    expect(legs.map(({ from, to, mode, tone }) => `${from}>${to}:${mode}:${tone}`)).toEqual([
      "Jakarta>Surabaya:PLANE:primary",
      "Surabaya>Malang:TRAIN:primary",
      "Malang>Denpasar:BUS:primary",
      "Denpasar>Jakarta:PLANE:soft",
    ]);
  });

  it("memilih pesawat untuk rute satu kota lintas pulau saat moda otomatis", () => {
    const legs = formPreviewLegs({ ...SAMPLE_FORM, type: "SINGLE", from: "jakarta", to: "labuan-bajo", mode: "" });

    expect(legs.map(({ mode, tone }) => `${mode}:${tone}`)).toEqual(["PLANE:primary", "PLANE:soft"]);
  });
});

describe("buildPlanMapData", () => {
  it("mengembalikan batas Indonesia ketika belum ada rute maupun pesanan", () => {
    const data = buildPlanMapData({ cities, route: [] });

    expect(data.bounds).toEqual(INDONESIA_BOUNDS);
    expect(data.cityPins).toHaveLength(cities.length);
    expect(data.arcs).toHaveLength(0);
    expect(data.markers).toHaveLength(0);
  });

  it("menghubungkan rute lintas pulau dengan GeoJSON per moda dan marker hotel/wisata", () => {
    const items: PlanItem[] = [
      makeItem({ id: "t1", mode: "PLANE", title: "GA 123 Jakarta–Surabaya", fromCity: "Jakarta", city: "Surabaya" }),
      makeItem({
        id: "t2",
        mode: "TRAIN",
        title: "KA 45 Surabaya–Malang",
        fromCity: "Surabaya",
        city: "Malang",
        startAt: "2027-02-05T12:00:00+07:00",
        endAt: "2027-02-05T14:00:00+07:00",
      }),
      makeItem({
        id: "h1",
        type: "HOTEL",
        refId: "room-malang",
        mode: null,
        fromCity: null,
        city: "Malang",
        title: "Hotel Malang",
        startAt: "2027-02-05T14:00:00+07:00",
        endAt: "2027-02-07T12:00:00+07:00",
      }),
      makeItem({
        id: "a1",
        type: "ATTRACTION",
        refId: "atr-bromo",
        mode: null,
        fromCity: null,
        city: "Malang",
        title: "Taman Nasional Bromo Tengger Semeru",
        startAt: "2027-02-06T04:00:00+07:00",
        endAt: "2027-02-06T10:00:00+07:00",
      }),
      makeItem({
        id: "t3",
        mode: "BUS",
        title: "Bus Malang–Denpasar",
        fromCity: "Malang",
        city: "Denpasar",
        startAt: "2027-02-07T15:00:00+07:00",
        endAt: "2027-02-08T03:00:00+08:00",
      }),
      makeItem({
        id: "t4",
        mode: "PLANE",
        title: "GA 456 Denpasar–Jakarta",
        fromCity: "Denpasar",
        city: "Jakarta",
        startAt: "2027-02-10T10:00:00+08:00",
        endAt: "2027-02-10T11:00:00+07:00",
      }),
    ];

    const legs = mapLegs({ items });
    const data = buildPlanMapData({
      cities,
      route: ["Jakarta", "Surabaya", "Malang", "Denpasar", "Jakarta"],
      legs,
      items,
    });

    expect(data.arcs).toHaveLength(4);
    expect(data.arcs[0].coordinates[0]).toEqual(AIRPORT_COORDS.jakarta);
    expect(data.arcs[0].coordinates[data.arcs[0].coordinates.length - 1]).toEqual(AIRPORT_COORDS.surabaya);
    expect(data.arcs[0].item?.id).toBe("t1");
    expect(data.markers).toHaveLength(6);

    const bromo = data.markers.find((marker) => marker.id === "a1");
    expect(bromo?.coord).toEqual(ATTRACTION_COORDS["atr-bromo"]);

    const legFeatures = data.geojson.features.filter((f) => f.properties.kind === "leg");
    expect(legFeatures).toHaveLength(4);
    expect(legFeatures.some((f) => f.properties.kind === "leg" && f.properties.stroke === "#0f766e")).toBe(true);
    expect(legFeatures.some((f) => f.properties.kind === "leg" && f.properties.stroke === "#62a8fa")).toBe(true);

    const url = geojsonIoUrl(data.geojson);
    expect(url.startsWith("https://geojson.io/#data=data:application/json,")).toBe(true);
    const decoded = JSON.parse(decodeURIComponent(url.split(",")[1]));
    expect(decoded.type).toBe("FeatureCollection");
    expect(decoded.features.length).toBe(data.geojson.features.length);

    expect(data.hubs.map((hub) => `${hub.id}:${hub.code ?? hub.kindLabel}`)).toEqual([
      "hub-jakarta-PLANE:CGK",
      "hub-surabaya-PLANE:SUB",
      "hub-surabaya-TRAIN:SGU",
      "hub-malang-TRAIN:ML",
      "hub-malang-BUS:Terminal",
      "hub-denpasar-BUS:Terminal",
      "hub-denpasar-PLANE:DPS",
    ]);
    expect(data.hubs.find((hub) => hub.id === "hub-surabaya-TRAIN")?.coord).toEqual(TRAIN_STATION_COORDS.surabaya);
    expect(data.hubs.find((hub) => hub.id === "hub-malang-BUS")?.coord).toEqual(BUS_TERMINAL_COORDS.malang);
    expect(data.hubs.find((hub) => hub.id === "hub-denpasar-PLANE")?.coord).toEqual(AIRPORT_COORDS.denpasar);
  });

  it("membuat marker stasiun pergi dan pulang tanpa duplikasi untuk rute kereta PP", () => {
    const items: PlanItem[] = [
      makeItem({ id: "t1", mode: "TRAIN", fromCity: "Jakarta", city: "Yogyakarta", title: "KA 72 Jakarta–Yogyakarta" }),
      makeItem({
        id: "t2",
        mode: "TRAIN",
        fromCity: "Yogyakarta",
        city: "Jakarta",
        title: "KA 73 Yogyakarta–Jakarta",
        startAt: "2027-02-07T15:00:00+07:00",
        endAt: "2027-02-07T22:00:00+07:00",
      }),
    ];
    const data = buildPlanMapData({ cities, route: ["Jakarta", "Yogyakarta", "Jakarta"], legs: mapLegs({ items }), items });

    expect(data.arcs[0].coordinates[0]).toEqual(TRAIN_STATION_COORDS.jakarta);
    expect(data.arcs[0].coordinates[data.arcs[0].coordinates.length - 1]).toEqual(TRAIN_STATION_COORDS.yogyakarta);
    expect(data.hubs).toHaveLength(2);
    expect(data.hubs[0]).toMatchObject({
      id: "hub-jakarta-TRAIN",
      name: "Stasiun Gambir",
      code: "GMR",
      kindLabel: "Stasiun",
      roles: ["DEPARTURE", "ARRIVAL"],
    });
    expect(data.hubs[1]).toMatchObject({
      id: "hub-yogyakarta-TRAIN",
      name: "Stasiun Yogyakarta",
      code: "YK",
      kindLabel: "Stasiun",
      roles: ["ARRIVAL", "DEPARTURE"],
    });
    expect(data.geojson.features.filter((f) => f.properties.kind === "hub")).toHaveLength(2);
  });

  it("menyebarkan marker hotel, kereta, dan wisata tanpa koordinat khusus di kota yang sama", () => {
    const items: PlanItem[] = [
      makeItem({ id: "t1", mode: "TRAIN", city: "Yogyakarta" }),
      makeItem({ id: "h1", type: "HOTEL", refId: "room-griya", mode: null, fromCity: null, city: "Yogyakarta", title: "Griya" }),
      makeItem({ id: "a1", type: "ATTRACTION", refId: "atr-tidak-ada", mode: null, fromCity: null, city: "Yogyakarta", title: "Wisata Baru" }),
    ];

    const data = buildPlanMapData({ cities, route: ["Jakarta", "Yogyakarta"], items });
    const unique = new Set(data.markers.map(({ coord }) => `${coord[0].toFixed(5)},${coord[1].toFixed(5)}`));

    expect(unique.size).toBe(3);
  });
});

describe("sinkronisasi place-coords dengan katalog", () => {
  it("memuat koordinat [longitude, latitude] yang sama persis untuk 19 bandara, 78 hotel, dan 80 tempat wisata", () => {
    expect(Object.keys(AIRPORT_COORDS).sort()).toEqual(catalogCities.map(({ id }) => id).sort());
    expect(Object.keys(HOTEL_COORDS).sort()).toEqual(catalogHotels.map(({ slug }) => slug).sort());
    expect(Object.keys(ATTRACTION_COORDS).sort()).toEqual(catalogAttractions.map(({ id }) => id).sort());

    for (const station of catalogStations.filter(({ type }) => type === "PLANE")) {
      expect(AIRPORT_COORDS[station.cityId], station.id).toEqual([station.longitude, station.latitude]);
    }
    for (const hotel of catalogHotels) {
      expect(HOTEL_COORDS[hotel.slug], hotel.slug).toEqual([hotel.longitude, hotel.latitude]);
    }
    for (const attraction of catalogAttractions) {
      expect(ATTRACTION_COORDS[attraction.id], attraction.id).toEqual([attraction.longitude, attraction.latitude]);
    }

    const kupang: City = {
      id: "kupang",
      name: "Kupang",
      code: "KOE",
      province: "Nusa Tenggara Timur",
      island: "Bali & Nusa Tenggara",
      utcOffset: 8,
      latitude: -10.1772,
      longitude: 123.607,
    };
    expect(resolveItemCoord({ type: "HOTEL", refId: "room-aston-kupang-family", mode: null }, kupang)).toEqual([
      123.6164, -10.1457,
    ]);
    expect(resolveItemCoord({ type: "ATTRACTION", refId: "atr-gua-kristal", mode: null }, kupang)).toEqual([
      123.5106, -10.2246,
    ]);
  });
});

describe("formPreviewLegs", () => {
  it("memakai moda sebenarnya per ruas untuk mode multi-kota", () => {
    const legs = formPreviewLegs({ ...SAMPLE_FORM, type: "MULTI" });

    expect(legs.map(({ from, to, mode, tone }) => `${from}>${to}:${mode}:${tone}`)).toEqual([
      "Jakarta>Surabaya:PLANE:primary",
      "Surabaya>Malang:TRAIN:primary",
      "Malang>Denpasar:BUS:primary",
      "Denpasar>Jakarta:PLANE:soft",
    ]);
  });

  it("memilih pesawat untuk rute satu kota lintas pulau saat moda otomatis", () => {
    const legs = formPreviewLegs({ ...SAMPLE_FORM, type: "SINGLE", from: "jakarta", to: "labuan-bajo", mode: "" });

    expect(legs.map(({ mode, tone }) => `${mode}:${tone}`)).toEqual(["PLANE:primary", "PLANE:soft"]);
  });
});
