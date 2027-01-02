// Pengujian draf pilihan sendiri: tanggal menginap, jam kunjungan, bentrok jadwal, dan isi permintaan ke server.
import { createPlanRequestSchema, type Attraction, type Room, type Transport } from "@buywaee/contracts";
import { checkSchedule } from "@buywaee/core";
import { describe, expect, it } from "vitest";
import {
  draftIssues,
  draftTotal,
  moveStart,
  stalePicks,
  stayDates,
  toPlanRequest,
  visitClash,
  visitDays,
  visitTimes,
  withoutPick,
  withPick,
  type TripDraft,
  type TripPick,
} from "@/lib/trip-draft";

const transport = (code: string, departAt: string, arriveAt: string, price = 350_000) =>
  ({
    id: `trn-${code}`,
    code,
    mode: "TRAIN",
    price,
    totalPrice: price * 4,
    departAt: `${departAt}:00+07:00`,
    arriveAt: `${arriveAt}:00+07:00`,
  }) as Transport;
const attraction = (id: string, name: string, openTime: string, closeTime: string, price = 100_000) =>
  ({ id, name, openTime, closeTime, price, totalPrice: price * 4 }) as Attraction;

const dayTrain = transport("KN 72", "2027-02-05T08:00", "2027-02-05T15:00");
const nightBus = transport("SL 74", "2027-02-05T20:00", "2027-02-06T05:00", 300_000);
const returnTrain = transport("KN 73", "2027-02-07T16:00", "2027-02-07T23:00");
const room = { roomId: "room-griya-family", hotel: "Griya Malioboro", totalPrice: 1_500_000 } as Room;
const tamanSari = attraction("atr-taman-sari", "Taman Sari", "09:00", "15:00");
const keraton = attraction("atr-keraton", "Keraton Yogyakarta", "08:30", "14:30");
const museumAngkut = attraction("atr-angkut", "Museum Angkut", "12:00", "20:00");

const outbound = (item: Transport): TripPick => ({ kind: "OUTBOUND", item, people: 4 });
const inbound = (item: Transport): TripPick => ({ kind: "RETURN", item, people: 4 });
const hotel = (checkIn = "2027-02-05", checkOut = "2027-02-07"): TripPick => ({
  kind: "HOTEL",
  item: room,
  checkIn,
  checkOut,
  people: 4,
});
const visit = (item: Attraction, date: string): TripPick => ({ kind: "ATTRACTION", item, date, people: 4 });

const draft = (picks: TripPick[] = [], overrides: Partial<TripDraft> = {}): TripDraft => ({
  from: "jakarta",
  to: "yogyakarta",
  roundTrip: true,
  startDate: "2027-02-05",
  endDate: "2027-02-07",
  adults: 2,
  childAges: [8, 5],
  picks,
  ...overrides,
});

describe("stayDates", () => {
  it("memakai tanggal perjalanan sebelum ada transportasi", () => {
    expect(stayDates(draft())).toEqual({ checkIn: "2027-02-05", checkOut: "2027-02-07", nights: 2 });
  });

  it("mulai di tanggal tiba, termasuk kalau tibanya keesokan hari", () => {
    expect(stayDates(draft([outbound(dayTrain)]))).toEqual({ checkIn: "2027-02-05", checkOut: "2027-02-07", nights: 2 });
    expect(stayDates(draft([outbound(nightBus)]))).toEqual({ checkIn: "2027-02-06", checkOut: "2027-02-07", nights: 1 });
  });
});

describe("withPick dan withoutPick", () => {
  it("mengganti transportasi searah dan hotel, tetapi menambah tempat wisata", () => {
    const first = draft([outbound(dayTrain), hotel(), visit(tamanSari, "2027-02-06")]);

    const second = [outbound(nightBus), visit(museumAngkut, "2027-02-06")].reduce(withPick, first);

    expect(second.picks.map(({ item }) => ("roomId" in item ? item.roomId : item.id))).toEqual([
      "room-griya-family",
      "atr-taman-sari",
      "trn-SL 74",
      "atr-angkut",
    ]);
  });

  it("memindahkan tanggal tempat wisata yang dipilih lagi, bukan menggandakannya", () => {
    const moved = withPick(draft([visit(tamanSari, "2027-02-06")]), visit(tamanSari, "2027-02-07"));

    expect(moved.picks).toEqual([visit(tamanSari, "2027-02-07")]);
  });

  it("menghapus hanya pilihan yang disebut", () => {
    const left = withoutPick(draft([visit(tamanSari, "2027-02-06"), hotel()]), visit(tamanSari, "2027-02-06"));

    expect(left.picks).toEqual([hotel()]);
  });
});

describe("moveStart", () => {
  it("menggeser tanggal pulang dan wisata supaya lama perjalanannya tetap", () => {
    const moved = moveStart(draft([visit(tamanSari, "2027-02-06")]), "2027-02-12");

    expect([moved.startDate, moved.endDate]).toEqual(["2027-02-12", "2027-02-14"]);
    expect(moved.picks).toEqual([visit(tamanSari, "2027-02-13")]);
  });

  it("berhenti di tanggal terakhir katalog", () => {
    expect(moveStart(draft(), "2027-03-30").endDate).toBe("2027-03-31");
  });
});

describe("stalePicks", () => {
  const complete = [outbound(dayTrain), inbound(returnTrain), hotel(), visit(tamanSari, "2027-02-06")];

  it("kosong kalau semua pilihan masih cocok dengan tanggal dan jumlah orang", () => {
    expect(stalePicks(draft(complete))).toEqual([]);
  });

  it("menandai hotel kalau transportasinya jadi tiba keesokan hari", () => {
    expect(stalePicks(withPick(draft(complete), outbound(nightBus)))).toEqual([hotel()]);
  });

  it("menandai transportasi yang tanggalnya berubah dan semua pilihan kalau jumlah orangnya berubah", () => {
    expect(stalePicks(draft(complete, { endDate: "2027-02-08" }))).toEqual([inbound(returnTrain), hotel()]);
    expect(stalePicks(draft(complete, { childAges: [8] }))).toHaveLength(4);
  });

  it("tidak menghitung anak di bawah 3 tahun, karena harganya tetap", () => {
    expect(stalePicks(draft(complete, { childAges: [8, 5, 2] }))).toEqual([]);
  });
});

describe("visitTimes", () => {
  it("mulai pukul 09.00 atau saat buka, selama 2 jam, dalam jam lokal kotanya", () => {
    expect(visitTimes(keraton, "2027-02-06")).toEqual({
      startAt: "2027-02-06T09:00:00+07:00",
      endAt: "2027-02-06T11:00:00+07:00",
    });
    expect(visitTimes(museumAngkut, "2027-02-06", 8)).toEqual({
      startAt: "2027-02-06T12:00:00+08:00",
      endAt: "2027-02-06T14:00:00+08:00",
    });
  });
});

describe("visitDays", () => {
  it("memuat hari tiba sampai hari pulang", () => {
    expect(visitDays(draft([outbound(nightBus)]))).toEqual(["2027-02-06", "2027-02-07"]);
  });

  it("kosong kalau belum ada transportasi atau hotel, karena tanggalnya bebas", () => {
    expect(visitDays(draft([visit(tamanSari, "2027-03-01")]))).toEqual([]);
  });
});

describe("visitClash", () => {
  const trip = draft([outbound(dayTrain), inbound(returnTrain), visit(tamanSari, "2027-02-06")]);

  it("menolak kunjungan sebelum tiba atau setelah berangkat pulang", () => {
    expect(visitClash(trip, keraton, "2027-02-05")).toBe("Mulai 09.00, Anda baru tiba 15.00");
    const earlyReturn = draft([inbound(transport("pagi", "2027-02-07T11:59", "2027-02-07T18:00"))]);
    expect(visitClash(earlyReturn, keraton, "2027-02-07")).toBe("Selesai 11.00, jadwal pulang berangkat 11.59");
  });

  it("menerima jeda tepat 60 menit", () => {
    const tight = draft([
      outbound(transport("dini", "2027-02-06T01:00", "2027-02-06T08:00")),
      inbound(transport("siang", "2027-02-06T12:00", "2027-02-06T19:00")),
    ]);

    expect(visitClash(tight, keraton, "2027-02-06")).toBeNull();
  });

  it("menolak jam yang bertumpuk, tetapi menerima tempat yang buka siang", () => {
    expect(visitClash(trip, keraton, "2027-02-06")).toBe("Bentrok dengan Taman Sari, 09.00–11.00");
    expect(visitClash(trip, museumAngkut, "2027-02-06")).toBeNull();
  });

  it("menolak tanggal di luar perjalanan", () => {
    expect(visitClash(trip, museumAngkut, "2027-02-10")).toBe("Di luar tanggal perjalanan");
  });
});

describe("draftIssues", () => {
  it("kosong kalau jadwalnya cocok", () => {
    const picks = [outbound(dayTrain), inbound(returnTrain), hotel(), visit(tamanSari, "2027-02-06")];

    expect(draftIssues(draft(picks))).toEqual([]);
  });

  it("menyebut pulang yang berangkat sebelum tiba dan hotel yang tidak terpakai", () => {
    const sameDay = draft([outbound(dayTrain), inbound(transport("x", "2027-02-05T15:59", "2027-02-05T22:00"))]);
    const noNight = draft([outbound(nightBus), hotel("2027-02-06", "2027-02-06")], { endDate: "2027-02-06" });

    expect(draftIssues(sameDay)).toEqual(["Jadwal pulang berangkat sebelum Anda tiba. Pilih jadwal pulang lain."]);
    expect(draftIssues(noNight)).toEqual(["Anda baru tiba di hari pulang, jadi hotelnya tidak terpakai."]);
  });

  it("menyebut tempat wisata yang tidak muat", () => {
    expect(draftIssues(draft([outbound(dayTrain), visit(tamanSari, "2027-02-05")]))).toEqual([
      "Taman Sari: mulai 09.00, Anda baru tiba 15.00.",
    ]);
  });

  // Keputusan akhirnya ada di server. Test ini menjaga supaya web tidak meloloskan atau menahan jadwal yang berbeda.
  it("sama dengan aturan jadwal di server untuk berbagai jam tiba, pulang, dan kunjungan", () => {
    const clocks = ["07:59", "08:00", "08:01", "11:59", "12:00", "15:00", "22:30"];
    const dates = ["2027-02-05", "2027-02-06", "2027-02-07"];
    const places = [tamanSari, keraton, museumAngkut];
    const different: string[] = [];

    for (const arrive of clocks) {
      for (const leave of clocks) {
        for (const place of places) {
          for (const date of dates) {
            const go = transport("go", "2027-02-05T01:00", `2027-02-05T${arrive}`);
            const back = transport("back", `2027-02-07T${leave}`, "2027-02-07T23:59");
            const web = draftIssues(draft([outbound(go), inbound(back), hotel(), visit(place, date)]));
            const server = checkSchedule({
              outbound: { departAt: new Date(go.departAt), arriveAt: new Date(go.arriveAt) },
              inbound: { departAt: new Date(back.departAt), arriveAt: new Date(back.arriveAt) },
              hotel: { checkIn: "2027-02-05", checkOut: "2027-02-07" },
              attractions: [{ ...place, date, closedDays: [] }],
            });
            if ((web.length === 0) !== server.ok) different.push(`${arrive} ${leave} ${place.name} ${date}`);
          }
        }
      }
    }

    expect(different).toEqual([]);
  });
});

describe("toPlanRequest", () => {
  it("mengirim rute, tanggal, dan semua pilihan", () => {
    const request = toPlanRequest(draft([outbound(dayTrain), inbound(returnTrain), hotel(), visit(tamanSari, "2027-02-06")]));

    expect(request).toEqual({
      from: "jakarta",
      to: "yogyakarta",
      startDate: "2027-02-05",
      endDate: "2027-02-07",
      adults: 2,
      childAges: [8, 5],
      budget: null,
      items: [
        { type: "TRANSPORT", refId: "trn-KN 72" },
        { type: "TRANSPORT", refId: "trn-KN 73" },
        { type: "HOTEL", refId: "room-griya-family", checkIn: "2027-02-05", checkOut: "2027-02-07" },
        { type: "ATTRACTION", refId: "atr-taman-sari", date: "2027-02-06" },
      ],
    });
    expect(createPlanRequestSchema.safeParse(request).success).toBe(true);
  });

  it("memakai tanggal pilihannya, bukan tanggal pencarian, untuk tiket sekali jalan", () => {
    const request = toPlanRequest(draft([outbound(dayTrain)], { roundTrip: false }));

    expect([request.startDate, request.endDate]).toEqual(["2027-02-05", "2027-02-05"]);
  });

  it("menulis satu kota saja kalau tidak ada transportasi", () => {
    const request = toPlanRequest(draft([visit(tamanSari, "2027-03-01")]));

    expect([request.from, request.to, request.startDate, request.endDate]).toEqual([
      "yogyakarta",
      "yogyakarta",
      "2027-03-01",
      "2027-03-01",
    ]);
  });
});

describe("draftTotal", () => {
  it("menjumlahkan harga semua pilihan", () => {
    expect(draftTotal(draft([outbound(dayTrain), hotel(), visit(tamanSari, "2027-02-06")]))).toBe(3_300_000);
  });
});
