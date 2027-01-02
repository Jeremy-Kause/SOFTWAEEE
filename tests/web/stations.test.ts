// Pengujian stasiun, bandara, dan terminal per moda. Daftarnya disalin ke web, jadi dijaga supaya sama dengan katalog.
import { describe, expect, it } from "vitest";
import { CATALOG_DATES, citiesWith, ISLANDS, modesBetween, reachableFrom, STATIONS, stationCode } from "@/lib/stations";
import { cities } from "../../packages/db/data/cities";
import { DAYS, FIRST_DATE } from "../../packages/db/data/demo-routes";
import { stations } from "../../packages/db/data/stations";
import { cityOf, dailyDepartures } from "../../packages/db/scripts/departures";

const MODES = ["TRAIN", "PLANE", "BUS"] as const;
const departures = dailyDepartures();

describe("STATIONS", () => {
  it.each(MODES)("memuat nama dan kode yang sama dengan katalog: %s", (mode) => {
    const catalog = stations
      .filter(({ type }) => type === mode)
      .map(({ cityId, name, code }) => `${cityId}|${name}|${code ?? ""}`);
    const web = Object.entries(STATIONS[mode]).flatMap(([cityId, list]) =>
      list.map(({ name, code }) => `${cityId}|${name}|${code ?? ""}`),
    );

    expect([...web].sort()).toEqual([...catalog].sort());
  });
});

describe("ISLANDS", () => {
  it("memuat semua kota katalog di pulaunya", () => {
    const web = ISLANDS.flatMap(({ name, cities: list }) => list.map((city) => `${name}|${city.id}|${city.name}`));

    expect([...web].sort()).toEqual(cities.map(({ island, id, name }) => `${island}|${id}|${name}`).sort());
  });
});

describe("reachableFrom", () => {
  it.each(MODES)("hanya menawarkan kota yang punya keberangkatan langsung: %s", (mode) => {
    const catalog = new Set(
      departures
        .filter((departure) => departure.mode === mode)
        .map(({ originId, destinationId }) => `${cityOf(originId).id}>${cityOf(destinationId).id}`),
    );
    const web = citiesWith(mode).flatMap((from) => reachableFrom(mode, from).map((to) => `${from}>${to}`));

    expect([...web].sort()).toEqual([...catalog].sort());
  });

  it("kosong untuk kota tanpa moda itu", () => {
    expect(reachableFrom("TRAIN", "denpasar")).toEqual([]);
  });
});

describe("modesBetween", () => {
  it("menyebut moda yang tersedia, kereta lebih dulu", () => {
    expect(modesBetween("jakarta", "yogyakarta")).toEqual(["TRAIN", "PLANE", "BUS"]);
    expect(modesBetween("jakarta", "denpasar")).toEqual(["PLANE"]);
    expect(modesBetween("malang", "denpasar")).toEqual(["BUS"]);
    expect(modesBetween("malang", "jayapura")).toEqual([]);
  });
});

describe("stationCode", () => {
  it("mengembalikan kode stasiun atau bandara, dan null kalau tidak ada", () => {
    expect(stationCode("Bandara Soekarno-Hatta")).toBe("CGK");
    expect(stationCode("Stasiun Gambir")).toBe("GMR");
    expect(stationCode("Terminal Giwangan")).toBeNull();
  });
});

describe("CATALOG_DATES", () => {
  it("sama dengan rentang tanggal katalog", () => {
    const last = new Date(Date.parse(FIRST_DATE) + (DAYS - 1) * 86_400_000).toISOString().slice(0, 10);

    expect(CATALOG_DATES).toEqual({ first: FIRST_DATE, last });
  });
});
