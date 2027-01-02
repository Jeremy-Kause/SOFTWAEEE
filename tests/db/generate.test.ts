import { describe, expect, it } from "vitest";
import { generateCatalog, JANUARY_DAYS, TEMPLATE_DAYS } from "../../packages/db/scripts/generate";

const catalog = generateCatalog();
const transport = (id: string) => catalog.transports.find((t) => t.id === id)!;
const wib = (value: string) => new Date(`${value}:00+07:00`);
const cityOf = new Map(catalog.stations.map((row) => [row.id, row.cityId]));
// Satu hari saja, karena jadwalnya berulang setiap hari
const oneDay = catalog.transports
  .filter((row) => row.id!.endsWith("20270205"))
  .map((row) => ({ ...row, from: cityOf.get(row.originId)!, to: cityOf.get(row.destinationId)! }));
const modesBetween = (from: string, to: string) =>
  [...new Set(oneDay.filter((row) => row.from === from && row.to === to).map((row) => row.mode))].sort();

describe("generateCatalog", () => {
  it("menghasilkan jumlah data sesuai ERD.md", () => {
    expect(catalog.cities).toHaveLength(19);
    expect(catalog.stations).toHaveLength(47);
    expect(catalog.transports).toHaveLength(39_150);
    expect(catalog.hotels).toHaveLength(78);
    expect(catalog.rooms).toHaveLength(197);
    expect(catalog.roomNights).toHaveLength(17_730);
    expect(catalog.attractions).toHaveLength(80);
  });

  it("mengisi koordinat valid di Indonesia untuk semua stasiun, hotel, dan tempat wisata", () => {
    for (const row of [...catalog.stations, ...catalog.hotels, ...catalog.attractions]) {
      expect(row.latitude, row.id).not.toBeNull();
      expect(row.longitude, row.id).not.toBeNull();
      expect(Math.abs(row.latitude!), row.id).toBeLessThan(11);
      expect(row.longitude!, row.id).toBeGreaterThan(95);
      expect(row.longitude!, row.id).toBeLessThan(142);
    }
  });

  it("menduplikat template jadwal 7 hari hingga 31 Januari saat memakai JANUARY_DAYS", () => {
    const january = generateCatalog(JANUARY_DAYS);
    const dates = [...new Set(january.roomNights.map((n) => new Date(n.date).toISOString().slice(0, 10)))].sort();

    expect(TEMPLATE_DAYS).toBe(7);
    expect(dates).toHaveLength(31);
    expect([dates[0], dates.at(-1)]).toEqual(["2027-01-01", "2027-01-31"]);
    expect(january.transports).toHaveLength(13_485);
    expect(january.roomNights).toHaveLength(6_107);

    const operators = new Set(january.transports.map((t) => t.operator));
    expect(operators).toContain("Pelita Air");
    expect(operators).toContain("TransNusa");
    expect(operators).toContain("NAM Air");
    expect(january.transports.some((t) => t.destinationId === "sta-el-tari")).toBe(true);
  });

  it("memberi ID yang unik dan rujukan yang ada", () => {
    for (const rows of [catalog.stations, catalog.transports, catalog.hotels, catalog.rooms, catalog.attractions]) {
      expect(new Set(rows.map((row) => row.id)).size).toBe(rows.length);
    }
    const stationIds = new Set<string>(catalog.stations.map((s) => s.id));
    expect(catalog.transports.every((t) => stationIds.has(t.originId) && stationIds.has(t.destinationId))).toBe(true);
    expect(catalog.transports.every((t) => Number.isInteger(t.price) && t.price > 0)).toBe(true);
    expect(catalog.transports.every((t) => t.arriveAt > t.departAt)).toBe(true);
  });

  it("menjangkau pulau-pulau besar dengan zona waktu yang benar", () => {
    const inZone = (utcOffset: number) =>
      catalog.cities.filter((city) => city.utcOffset === utcOffset).map((city) => city.id).sort();

    expect(new Set(catalog.cities.map((city) => city.island))).toEqual(
      new Set(["Jawa", "Sumatra", "Bali & Nusa Tenggara", "Kalimantan", "Sulawesi", "Papua"]),
    );
    expect(inZone(8)).toEqual(["balikpapan", "denpasar", "kupang", "labuan-bajo", "lombok", "makassar"]);
    expect(inZone(9)).toEqual(["jayapura"]);
    expect(new Set(catalog.cities.map((city) => city.code)).size).toBe(catalog.cities.length);
  });

  it("mengisi setiap kota dengan bandara berkoordinat, hotel, kamar keluarga, dan wisata", () => {
    for (const { id } of catalog.cities) {
      const airport = catalog.stations.find((row) => row.cityId === id && row.type === "PLANE");
      const hotels = catalog.hotels.filter((row) => row.cityId === id).map((row) => row.id);
      const capacities = catalog.rooms.filter((row) => hotels.includes(row.hotelId)).map((row) => row.capacity);

      expect(airport, id).toMatchObject({ code: expect.stringMatching(/^[A-Z]{3}$/) });
      expect(Math.abs(airport!.latitude!), id).toBeLessThan(11);
      expect(airport!.longitude, id).toBeGreaterThan(95);
      expect(hotels.length, id).toBeGreaterThanOrEqual(3);
      expect(capacities, id).toContain(4);
      expect(catalog.attractions.filter((row) => row.cityId === id).length, id).toBeGreaterThanOrEqual(4);
    }
  });

  it("bisa membawa pengguna dari Jakarta ke setiap kota dan kembali di hari yang sama", () => {
    for (const { id } of catalog.cities.filter((city) => city.id !== "jakarta")) {
      expect(modesBetween("jakarta", id), id).not.toEqual([]);
      expect(modesBetween(id, "jakarta"), id).not.toEqual([]);
    }
  });

  it("menyediakan kereta di Jawa dan Sumatra saja, dan bus antarpulau lewat penyeberangan", () => {
    const islandOf = new Map(catalog.cities.map((city) => [city.id, city.island]));
    const trains = oneDay.filter((row) => row.mode === "TRAIN");

    expect(new Set(trains.map((row) => islandOf.get(row.from)))).toEqual(new Set(["Jawa", "Sumatra"]));
    expect(modesBetween("palembang", "bandar-lampung")).toEqual(["BUS", "TRAIN"]);
    expect(modesBetween("malang", "denpasar")).toEqual(["BUS"]);
    expect(modesBetween("denpasar", "lombok")).toEqual(["BUS", "PLANE"]);
  });

  it("menjual setiap ruas satu perjalanan beserta kota yang dilalui, searah perjalanannya", () => {
    const anggrek = oneDay.filter((row) => row.code === "Anggrek 1");
    const back = oneDay.find((row) => row.code === "Anggrek 2" && row.from === "surabaya" && row.to === "jakarta");

    expect(anggrek.map((row) => [row.from, row.to, row.via])).toEqual([
      ["jakarta", "semarang", ["Cirebon"]],
      ["jakarta", "surabaya", ["Cirebon", "Semarang"]],
      ["semarang", "surabaya", []],
    ]);
    expect(anggrek[0].price).toBeLessThan(anggrek[1].price);
    expect(back?.via).toEqual(["Semarang", "Cirebon"]);
  });

  it("menghitung jam tiba pesawat menurut zona waktu", () => {
    const flight = oneDay.find((row) => row.code === "GA 228")!;

    // Berangkat 07.20 WIB, terbang 5 jam 35 menit, tiba 14.55 WIT
    expect([flight.from, flight.to]).toEqual(["jakarta", "jayapura"]);
    expect(flight.departAt).toEqual(new Date("2027-02-05T07:20:00+07:00"));
    expect(flight.arriveAt).toEqual(new Date("2027-02-05T14:55:00+09:00"));
  });

  it("tidak menambah jadwal di rute demo Jakarta–Yogyakarta, kecuali kereta pagi ke Jakarta", () => {
    const codes = (from: string, to: string) =>
      oneDay.filter((row) => row.from === from && row.to === to).map((row) => row.code);

    expect(codes("jakarta", "yogyakarta")).toEqual(["KN 72", "SL 72", "AS 72", "KN 78"]);
    expect(codes("yogyakarta", "jakarta")).toEqual(["SL 73", "AS 73", "KN 73", "KN 79", "Argo Lawu 13"]);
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

  it("menjadikan Wisma Kaliurang dan Taman Sari yang termurah di Yogyakarta", () => {
    const cheapest = <T extends { id: string; price: number }>(rows: T[]) => [...rows].sort((a, b) => a.price - b.price)[0].id;
    const hotels = new Set(catalog.hotels.filter((row) => row.cityId === "yogyakarta").map((row) => row.id));
    const rooms = catalog.rooms
      .filter((room) => hotels.has(room.hotelId) && room.capacity === 4)
      .map((room) => ({ id: room.id as string, price: catalog.roomNights.find((night) => night.roomId === room.id)!.price }));

    expect(cheapest(rooms)).toBe("room-wisma-kaliurang-family");
    expect(cheapest(catalog.attractions.filter((row) => row.cityId === "yogyakarta"))).toBe("atr-taman-sari");
  });

  it("punya wisata Yogyakarta yang buka Sabtu dan Minggu", () => {
    const open = catalog.attractions.filter(
      (a) => a.cityId === "yogyakarta" && !a.closedDays.includes(6) && !a.closedDays.includes(0),
    );
    expect(open.map((a) => a.id)).toContain("atr-taman-sari");
  });
});
