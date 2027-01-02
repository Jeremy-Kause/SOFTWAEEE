// Pengujian penyesuaian pilihan saat tanggal atau jumlah orang berubah: yang sama dicari lagi, yang habis dilaporkan.
import type { Attraction, Room, Transport } from "@buywaee/contracts";
import { describe, expect, it } from "vitest";
import { refitDraft, type Catalog } from "@/lib/refit-draft";
import { moveStart, type TripDraft, type TripPick } from "@/lib/trip-draft";

const transport = (code: string, departAt: string, arriveAt: string, people = 4) =>
  ({
    id: `trn-${code}-${departAt.slice(0, 10)}`,
    mode: "BUS",
    code,
    from: "Terminal Pulo Gebang",
    to: "Terminal Giwangan",
    departAt: `${departAt}:00+07:00`,
    arriveAt: `${arriveAt}:00+07:00`,
    price: 300_000,
    totalPrice: 300_000 * people,
  }) as Transport;
const room = (people = 4) =>
  ({ roomId: "room-griya-family", hotel: "Griya Malioboro", room: "Family Room", totalPrice: 375_000 * people }) as Room;
const tamanSari = (people = 4) => ({ id: "atr-taman-sari", name: "Taman Sari", totalPrice: 100_000 * people }) as Attraction;

const nightBus: TripPick = {
  kind: "OUTBOUND",
  item: transport("SL 74", "2027-02-05T20:00", "2027-02-06T05:00"),
  people: 4,
};
const hotel: TripPick = { kind: "HOTEL", item: room(), checkIn: "2027-02-06", checkOut: "2027-02-07", people: 4 };
const visit: TripPick = { kind: "ATTRACTION", item: tamanSari(), date: "2027-02-06", people: 4 };
const draft: TripDraft = {
  from: "jakarta",
  to: "yogyakarta",
  roundTrip: true,
  startDate: "2027-02-05",
  endDate: "2027-02-07",
  adults: 2,
  childAges: [8, 5],
  picks: [nightBus, hotel, visit],
};

// Katalog tiruan yang mencatat apa yang dicari
function fakeCatalog(overrides: Partial<Catalog> = {}) {
  const queries: unknown[] = [];
  const catalog: Catalog = {
    getTransports: async (query) => {
      queries.push(query);
      const next = new Date(Date.parse(query.date) + 86_400_000).toISOString().slice(0, 10);
      return [transport("SL 74", `${query.date}T20:00`, `${next}T05:00`, query.people)];
    },
    getHotels: async (query) => {
      queries.push(query);
      return [room(query.people)];
    },
    getAttractions: async (query) => {
      queries.push(query);
      return [tamanSari(query.people)];
    },
    ...overrides,
  };
  return { catalog, queries };
}

describe("refitDraft", () => {
  it("tidak mencari apa pun kalau semua pilihan masih berlaku", async () => {
    const { catalog, queries } = fakeCatalog();

    expect(await refitDraft(draft, catalog)).toEqual({ draft, lost: [] });
    expect(queries).toEqual([]);
  });

  it("memindahkan transportasi dulu, lalu hotel mengikuti tanggal tiba yang baru", async () => {
    const { catalog, queries } = fakeCatalog();

    const { draft: moved, lost } = await refitDraft(moveStart(draft, "2027-02-12"), catalog);

    expect(lost).toEqual([]);
    expect(queries).toEqual([
      { from: "jakarta", to: "yogyakarta", date: "2027-02-12", people: 4, mode: "BUS" },
      { city: "yogyakarta", checkIn: "2027-02-13", checkOut: "2027-02-14", people: 4 },
    ]);
    expect(moved.picks).toEqual([
      { kind: "OUTBOUND", item: transport("SL 74", "2027-02-12T20:00", "2027-02-13T05:00"), people: 4 },
      { ...hotel, checkIn: "2027-02-13", checkOut: "2027-02-14" },
      { ...visit, date: "2027-02-13" },
    ]);
  });

  it("menghitung ulang semua harga saat jumlah orang berubah", async () => {
    const { catalog } = fakeCatalog();

    const { draft: smaller } = await refitDraft({ ...draft, childAges: [] }, catalog);

    expect(smaller.picks.map(({ item, people }) => [item.totalPrice, people])).toEqual([
      [600_000, 2],
      [750_000, 2],
      [200_000, 2],
    ]);
  });

  it("melepas pilihan yang habis dan menyebut namanya", async () => {
    const { catalog } = fakeCatalog({ getHotels: async () => [] });

    const { draft: left, lost } = await refitDraft({ ...draft, childAges: [] }, catalog);

    expect(lost).toEqual(["Griya Malioboro"]);
    expect(left.picks.map(({ kind }) => kind)).toEqual(["OUTBOUND", "ATTRACTION"]);
  });

  it("mencari arah sebaliknya di tanggal pulang untuk transportasi pulang", async () => {
    const { catalog, queries } = fakeCatalog();
    const inbound: TripPick = { ...nightBus, kind: "RETURN" };

    await refitDraft({ ...draft, picks: [inbound] }, catalog);

    expect(queries).toEqual([{ from: "yogyakarta", to: "jakarta", date: "2027-02-07", people: 4, mode: "BUS" }]);
  });

  it("membiarkan hotel kalau tidak ada malam tersisa, supaya masalahnya terlihat", async () => {
    const { catalog, queries } = fakeCatalog();
    const sameDay = { ...draft, endDate: "2027-02-06", picks: [nightBus, hotel] };

    expect((await refitDraft(sameDay, catalog)).draft.picks).toEqual([nightBus, hotel]);
    expect(queries).toEqual([]);
  });
});
