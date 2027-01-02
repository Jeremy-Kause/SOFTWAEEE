// Pengujian rute kota satu rencana, kode rute, dan pengelompokan kota per pulau.
import type { City, PlanItem } from "@buywaee/contracts";
import { describe, expect, it } from "vitest";
import { cityCode, groupByIsland, planCities, routeCodes } from "@/lib/plan-route";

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

describe("routeCodes dan cityCode", () => {
  it("menulis pulang pergi dengan panah dua arah", () => {
    expect(routeCodes(["JKT", "YOG", "JKT"])).toBe("JKT ⇄ YOG");
    expect(routeCodes(["JKT", "SUB", "MLG", "SUB"])).toBe("JKT → SUB → MLG → SUB");
  });

  it("tidak menebak kode kota yang tidak dikenal", () => {
    expect(cityCode(cities, "Jayapura")).toBe("DJJ");
    expect(cityCode(cities, "Ambon")).toBe("AMB");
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
