// Pengujian detail, filter, dan urutan hasil pencarian yang berbeda untuk kereta, pesawat, dan bus.
import type { Transport } from "@buywaee/contracts";
import { describe, expect, it } from "vitest";
import { applyFilters, filterGroups } from "@/lib/filters";
import { sortTransports, TRANSPORT_FILTERS, transportDetails } from "@/lib/transport-details";

const transport = (overrides: Partial<Transport>): Transport => ({
  id: "trn-1",
  mode: "TRAIN",
  operator: "KAI",
  code: "Anggrek 1",
  class: "Eksekutif",
  from: "Stasiun Gambir",
  to: "Stasiun Surabaya Pasarturi",
  via: ["Cirebon", "Semarang"],
  facilities: ["AC", "Stopkontak", "Kursi rebah", "Kereta makan"],
  departAt: "2027-02-05T08:20:00+07:00",
  arriveAt: "2027-02-05T16:05:00+07:00",
  price: 700_000,
  totalPrice: 2_800_000,
  seatsLeft: 48,
  ...overrides,
});

const flight = (overrides: Partial<Transport>) =>
  transport({ mode: "PLANE", class: "Ekonomi", via: [], facilities: ["Kabin 7 kg", "Bagasi 20 kg"], ...overrides });

describe("transportDetails", () => {
  it("menulis tata kursi untuk kereta dan bus, tanpa AC karena semuanya ber-AC", () => {
    expect(transportDetails(transport({}))).toEqual(["Kursi 2-2", "Stopkontak", "Kursi rebah", "Kereta makan"]);
    expect(transportDetails(transport({ mode: "BUS", class: "Travel", facilities: ["AC", "Kursi rebah"] }))).toEqual([
      "Kursi 1-2",
      "Kursi rebah",
    ]);
  });

  it("menulis bagasi untuk pesawat", () => {
    expect(transportDetails(flight({}))).toEqual(["Kabin 7 kg", "Bagasi 20 kg"]);
  });
});

describe("filterGroups", () => {
  it("menawarkan kelas dan waktu untuk kereta", () => {
    const trains = [
      transport({ class: "Ekonomi" }),
      transport({ class: "Eksekutif", departAt: "2027-02-05T18:00:00+07:00" }),
    ];

    expect(filterGroups(TRANSPORT_FILTERS.TRAIN, trains).map(({ label, options }) => [label, options])).toEqual([
      ["Kelas", ["Ekonomi", "Eksekutif"]],
      ["Berangkat", ["Pagi", "Malam"]],
    ]);
  });

  it("menawarkan maskapai dan bagasi untuk pesawat", () => {
    const flights = [
      flight({ operator: "Garuda Indonesia" }),
      flight({ operator: "Indonesia AirAsia", facilities: ["Kabin 7 kg", "Bagasi 15 kg"] }),
    ];

    expect(filterGroups(TRANSPORT_FILTERS.PLANE, flights).map(({ label, options }) => [label, options])).toEqual([
      ["Maskapai", ["Garuda Indonesia", "Indonesia AirAsia"]],
      ["Bagasi", ["Bagasi 15 kg", "Bagasi 20 kg"]],
    ]);
  });

  it("mengurutkan waktu berangkat dari pagi ke malam, bukan menurut harga", () => {
    const at = (clock: string) => flight({ departAt: `2027-02-05T${clock}:00+07:00` });
    const [times] = filterGroups(TRANSPORT_FILTERS.PLANE, [at("18:40"), at("06:30"), at("13:00")]);

    expect(times.options).toEqual(["Pagi", "Siang", "Malam"]);
  });

  it("menawarkan fasilitas untuk bus, hanya yang membedakan hasilnya", () => {
    const buses = [
      transport({ mode: "BUS", class: "Patas", facilities: ["AC", "Kursi rebah"] }),
      transport({ mode: "BUS", class: "Patas", facilities: ["AC", "Kursi rebah", "Toilet"] }),
    ];

    expect(filterGroups(TRANSPORT_FILTERS.BUS, buses).map(({ label, options }) => [label, options])).toEqual([["Fasilitas", ["Toilet"]]]);
  });

  it("tidak menawarkan apa pun kalau hasilnya hanya satu", () => {
    expect(filterGroups(TRANSPORT_FILTERS.PLANE, [flight({})])).toEqual([]);
  });
});

describe("applyFilters", () => {
  const economy = transport({ id: "pagi", class: "Ekonomi" });
  const executive = transport({ id: "malam", class: "Eksekutif", departAt: "2027-02-05T20:30:00+07:00" });

  it("menggabungkan pilihan dalam satu kelompok, dan mempersempit antar kelompok", () => {
    const ids = (selected: string[]) => applyFilters(TRANSPORT_FILTERS.TRAIN, [economy, executive], selected).map(({ id }) => id);

    expect(ids([])).toEqual(["pagi", "malam"]);
    expect(ids(["Ekonomi", "Eksekutif"])).toEqual(["pagi", "malam"]);
    expect(ids(["Ekonomi"])).toEqual(["pagi"]);
    expect(ids(["Ekonomi", "Malam"])).toEqual([]);
  });

  it("menuntut semua fasilitas yang dipilih, bukan salah satunya", () => {
    const bus = (id: string, facilities: string[]) => transport({ id, mode: "BUS", facilities });
    const buses = [bus("toilet", ["Toilet"]), bus("lengkap", ["Toilet", "Selimut"])];

    expect(applyFilters(TRANSPORT_FILTERS.BUS, buses, ["Toilet", "Selimut"]).map(({ id }) => id)).toEqual(["lengkap"]);
  });

  it("menganggap berangkat sebelum pukul 05.00 sebagai malam, dan tepat pukul 12.00 sebagai siang", () => {
    const early = transport({ id: "dini", departAt: "2027-02-05T04:30:00+07:00" });
    const noon = transport({ id: "siang", departAt: "2027-02-05T12:00:00+07:00" });

    expect(applyFilters(TRANSPORT_FILTERS.TRAIN, [early, noon], ["Malam"]).map(({ id }) => id)).toEqual(["dini"]);
    expect(applyFilters(TRANSPORT_FILTERS.TRAIN, [early, noon], ["Siang"]).map(({ id }) => id)).toEqual(["siang"]);
  });
});

describe("sortTransports", () => {
  const cheap = transport({ id: "murah", price: 100, departAt: "2027-02-05T20:00:00+07:00", arriveAt: "2027-02-06T08:00:00+07:00" });
  const fast = transport({ id: "cepat", price: 300, departAt: "2027-02-05T12:00:00+07:00", arriveAt: "2027-02-05T13:00:00+07:00" });
  const early = transport({ id: "awal", price: 200, departAt: "2027-02-05T06:00:00+07:00", arriveAt: "2027-02-05T12:00:00+07:00" });
  const order = (by: Parameters<typeof sortTransports>[1]) => sortTransports([fast, cheap, early], by).map(({ id }) => id);

  it("mengurutkan menurut harga, lama perjalanan, atau jam berangkat", () => {
    expect(order("CHEAPEST")).toEqual(["murah", "awal", "cepat"]);
    expect(order("FASTEST")).toEqual(["cepat", "awal", "murah"]);
    expect(order("EARLIEST")).toEqual(["awal", "cepat", "murah"]);
  });
});
