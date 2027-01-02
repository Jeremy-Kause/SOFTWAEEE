// Pengujian rute kota satu rencana, kode rute, dan pengelompokan kota per pulau.
import type { City, PlanItem } from "@buywaee/contracts";
import { describe, expect, it } from "vitest";
import { groupByIsland, mapLegs, planCities } from "@/lib/plan-route";

const trip = (fromCity: string, city: string, status: PlanItem["status"] = "ACTIVE") =>
  ({ type: "TRANSPORT", fromCity, city, status }) as PlanItem;
const hotel = { type: "HOTEL", fromCity: null, city: "Malang", status: "ACTIVE" } as PlanItem;
const plan = (...items: PlanItem[]) => ({ from: "Jakarta", to: "Malang", items });

const city = (id: string, name: string, code: string, island: string) => ({ id, name, code, island }) as City;
const cities = [
  city("jayapura", "Jayapura", "DJJ", "Papua"),
  city("malang", "Malang", "MLG", "Jawa"),
  city("surabaya", "Surabaya", "SUB", "Jawa"),
];

describe("planCities", () => {
  it("membaca kota berurutan dari transportasinya", () => {
    const items = [trip("Jakarta", "Surabaya"), trip("Surabaya", "Malang"), hotel, trip("Malang", "Jakarta")];

    expect(planCities(plan(...items))).toEqual(["Jakarta", "Surabaya", "Malang", "Jakarta"]);
  });

  it("melewati transportasi yang sudah diganti, tetapi tidak yang dibatalkan", () => {
    const items = [trip("Jakarta", "Malang", "REPLACED"), trip("Jakarta", "Malang", "CANCELED"), trip("Malang", "Jakarta")];

    expect(planCities(plan(...items))).toEqual(["Jakarta", "Malang", "Jakarta"]);
  });

  it("memakai kota rencana kalau belum ada transportasi", () => {
    expect(planCities(plan(hotel))).toEqual(["Jakarta", "Malang"]);
  });
});

describe("mapLegs", () => {
  const ride = (fromCity: string, city: string, overrides: Partial<PlanItem> = {}) =>
    ({
      ...trip(fromCity, city),
      mode: "TRAIN",
      startAt: "2027-02-05T08:00:00+07:00",
      endAt: "2027-02-05T15:00:00+07:00",
      ...overrides,
    }) as PlanItem;
  const summary = (...items: PlanItem[]) =>
    mapLegs(plan(...items)).map(({ from, to, tone, label }) => `${from}>${to} ${tone} ${label}`);

  it("menyebut pergi dan pulang untuk satu kota tujuan", () => {
    expect(summary(ride("Jakarta", "Malang"), hotel, ride("Malang", "Jakarta"))).toEqual([
      "Jakarta>Malang primary Pergi, 7 jam",
      "Malang>Jakarta soft Pulang, 7 jam",
    ]);
  });

  it("cukup menulis lama perjalanan untuk beberapa kota", () => {
    expect(summary(ride("Jakarta", "Surabaya"), ride("Surabaya", "Malang"), ride("Malang", "Jakarta"))).toEqual([
      "Jakarta>Surabaya primary 7 jam",
      "Surabaya>Malang primary 7 jam",
      "Malang>Jakarta soft 7 jam",
    ]);
  });

  it("menandai transportasi yang dibatalkan, tetapi tidak yang hanya terlambat", () => {
    const train = ride("Jakarta", "Malang", { id: "i1", status: "DISRUPTED" });
    const disruption = { id: "d1", itemId: "i1", delayMinutes: null, reason: "" };
    const tone = (type: "CANCELED" | "DELAYED") =>
      mapLegs({ ...plan(train), disruption: { ...disruption, type } }).map((leg) => leg.tone);

    expect(tone("CANCELED")).toEqual(["canceled"]);
    expect(tone("DELAYED")).toEqual(["primary"]);
  });

  it("melewati pesanan yang sudah diganti atau dibatalkan", () => {
    expect(summary(ride("Jakarta", "Malang", { status: "REPLACED" }), ride("Malang", "Jakarta", { status: "CANCELED" }))).toEqual([]);
  });
});

describe("groupByIsland", () => {
  it("menaruh pulau dengan kota terbanyak lebih dulu", () => {
    expect(groupByIsland(cities).map(([island, members]) => [island, members.length])).toEqual([
      ["Jawa", 2],
      ["Papua", 1],
    ]);
  });
});
