import { describe, expect, it } from "vitest";
import { generateCatalog } from "../../packages/db/scripts/generate";

const catalog = generateCatalog();
const transport = (id: string) => catalog.transports.find((t) => t.id === id)!;
const wib = (value: string) => new Date(`${value}:00+07:00`);

describe("generateCatalog", () => {
  it("menghasilkan jumlah data sesuai ERD.md", () => {
    expect(catalog.cities).toHaveLength(6);
    expect(catalog.transports).toHaveLength(3600);
    expect(catalog.hotels).toHaveLength(24);
    expect(catalog.rooms).toHaveLength(48);
    expect(catalog.roomNights).toHaveLength(4320);
    expect(catalog.attractions).toHaveLength(24);
  });

  it("memberi ID yang unik dan rujukan yang ada", () => {
    for (const rows of [catalog.stations, catalog.transports, catalog.hotels, catalog.rooms, catalog.attractions]) {
      expect(new Set(rows.map((row) => row.id)).size).toBe(rows.length);
    }
    const stationIds = new Set<string>(catalog.stations.map((s) => s.id));
    expect(catalog.transports.every((t) => stationIds.has(t.originId) && stationIds.has(t.destinationId))).toBe(true);
    expect(catalog.transports.every((t) => Number.isInteger(t.price))).toBe(true);
  });

  it("memuat keberangkatan yang wajib ada untuk demo, dengan kursi cukup", () => {
    const required: [string, string, string, string, number][] = [
      ["trn-kn72-20270205", "sta-lempuyangan", "2027-02-05T08:00", "2027-02-05T15:00", 350_000],
      ["trn-kn73-20270207", "sta-pasar-senen", "2027-02-07T16:00", "2027-02-07T23:00", 350_000],
      ["trn-sl72-20270205", "sta-giwangan", "2027-02-05T11:00", "2027-02-05T20:00", 300_000],
      ["trn-as72-20270205", "sta-yia", "2027-02-05T12:30", "2027-02-05T13:45", 800_000],
      ["trn-kn72-20270206", "sta-lempuyangan", "2027-02-06T08:00", "2027-02-06T15:00", 350_000],
    ];
    for (const [id, destinationId, departAt, arriveAt, price] of required) {
      expect(transport(id), id).toMatchObject({ destinationId, departAt: wib(departAt), arriveAt: wib(arriveAt), price });
      expect(transport(id).seatsLeft).toBeGreaterThanOrEqual(4);
    }
  });

  it("menjadikan Griya Family kamar Malioboro termurah untuk 4 orang", () => {
    const malioboro = new Set(catalog.hotels.filter((h) => h.area === "Malioboro").map((h) => h.id));
    const perNight = catalog.rooms
      .filter((room) => malioboro.has(room.hotelId))
      .map((room) => {
        const night = catalog.roomNights.find((n) => n.roomId === room.id)!;
        return { id: room.id, price: night.price * Math.ceil(4 / room.capacity) };
      })
      .sort((a, b) => a.price - b.price);

    expect(perNight[0]).toEqual({ id: "room-griya-family", price: 750_000 });
  });

  it("punya wisata Yogyakarta yang buka Sabtu dan Minggu", () => {
    const open = catalog.attractions.filter(
      (a) => a.cityId === "yogyakarta" && !a.closedDays.includes(6) && !a.closedDays.includes(0),
    );
    expect(open.map((a) => a.id)).toContain("atr-taman-sari");
  });
});
