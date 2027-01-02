// Pengujian gambar hotel dan wisata: semua tempat di katalog punya gambar, dan berkasnya ada.
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { attractionArt, hotelArt, JAVA_HUBS } from "@/lib/artwork";
import { attractions } from "../../packages/db/data/attractions";
import { cities } from "../../packages/db/data/cities";
import { hotels } from "../../packages/db/data/hotels";

const exists = (path: string) => existsSync(`apps/web/public${path}`);

describe("attractionArt", () => {
  it("punya gambar sendiri untuk setiap tempat wisata di katalog", () => {
    const withoutArt = attractions.filter(({ id }) => attractionArt(id) === attractionArt("atr-tidak-dikenal"));

    // Museum umum memang memakai gambar bawaan
    expect(withoutArt.filter(({ name }) => !name.includes("Museum") && !name.includes("House of Sampoerna"))).toEqual([]);
  });

  it("membedakan gambar tempat wisata di kota yang sama", () => {
    const twins = attractions.filter(({ id, cityId }) =>
      attractions.some((other) => other.id !== id && other.cityId === cityId && attractionArt(other.id) === attractionArt(id)),
    );

    expect(twins.map(({ id, cityId }) => `${cityId}: ${id} ${attractionArt(id)}`)).toEqual([]);
  });

  it("hanya menunjuk berkas yang ada", () => {
    expect(attractions.map(({ id }) => attractionArt(id)).filter((art) => !exists(art))).toEqual([]);
  });
});

describe("hotelArt", () => {
  it("selalu sama untuk nama yang sama, dan hanya menunjuk berkas yang ada", () => {
    expect(hotelArt("Griya Malioboro")).toBe(hotelArt("Griya Malioboro"));
    expect(hotels.map(({ name }) => hotelArt(name)).filter((art) => !exists(art))).toEqual([]);
  });

  it("menyesuaikan gambar dengan kawasannya kalau terbaca dari namanya", () => {
    expect(hotelArt("Lembang Hijau")).toContain("hotel-gunung");
    expect(hotelArt("Wisma Teluk Ancol")).toContain("hotel-laut");
    expect(hotelArt("Ramayana Resort Kuta")).toContain("resor");
  });
});

describe("JAVA_HUBS", () => {
  it("memuat semua kota Pulau Jawa di katalog", () => {
    expect(Object.keys(JAVA_HUBS).sort()).toEqual(
      cities.filter(({ island }) => island === "Jawa").map(({ id }) => id).sort(),
    );
  });
});
