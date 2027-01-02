import {
  AppError,
  buildCandidate,
  createBundle,
  markAffected,
  payPlan,
  pickOptions,
  updatePlan,
} from "@buywaee/core";
import {
  allScenarios,
  disruptionScenarios,
  multiCityScenarios,
  planningScenarios,
  securityCases,
} from "@buywaee/evals/scenarios";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { generateCatalog } from "../../packages/db/scripts/generate";
import { resetDb, transports } from "../helpers/plan-db";
import { payment, trip, USER } from "../helpers/rina";

vi.mock("@buywaee/db", async () => ({ db: (await import("../helpers/plan-db")).planDb }));

const catalog = generateCatalog();
const hotels = new Map(catalog.hotels.map((h) => [h.id as string, h]));
const byId = <T extends { id: string }>(rows: T[]) => new Map(rows.map((row) => [row.id, row]));
const findScenario = (id: string) => allScenarios.find((s) => s.id === id)!;

function rinaDisruptionContext(type: "CANCELED" | "DELAYED", delayMinutes: number | null) {
  const tOut = transports.find((t) => t.id === "trn-kn72-20270205")!;
  const tIn = transports.find((t) => t.id === "trn-kn73-20270207")!;
  const hotelGriya = hotels.get("hotel-griya")!;
  const tamanSari = catalog.attractions.find((a) => a.id === "atr-taman-sari")!;
  const items = [
    {
      id: "i1",
      role: "outbound" as const,
      refId: tOut.id,
      type: "TRANSPORT" as const,
      dependsOnItemId: null,
      startAt: tOut.departAt,
      endAt: tOut.arriveAt,
      quantity: 4,
      price: 1_400_000,
      status: "ACTIVE" as const,
      transport: tOut,
    },
    {
      id: "i2",
      role: "hotel" as const,
      refId: "room-griya-family",
      type: "HOTEL" as const,
      dependsOnItemId: "i1",
      startAt: new Date("2027-02-05T14:00:00+07:00"),
      endAt: new Date("2027-02-07T12:00:00+07:00"),
      quantity: 1,
      price: 1_500_000,
      status: "ACTIVE" as const,
      hotel: hotelGriya,
    },
    {
      id: "i3",
      role: "attraction" as const,
      refId: "atr-taman-sari",
      type: "ATTRACTION" as const,
      dependsOnItemId: "i1",
      startAt: new Date("2027-02-06T09:00:00+07:00"),
      endAt: new Date("2027-02-06T11:00:00+07:00"),
      quantity: 4,
      price: 400_000,
      status: "ACTIVE" as const,
      attraction: tamanSari,
    },
    {
      id: "i4",
      role: "inbound" as const,
      refId: tIn.id,
      type: "TRANSPORT" as const,
      dependsOnItemId: "i1",
      startAt: tIn.departAt,
      endAt: tIn.arriveAt,
      quantity: 4,
      price: 1_400_000,
      status: "ACTIVE" as const,
      transport: tIn,
    },
  ];
  const marks = markAffected(items, { itemId: "i1", type, delayMinutes });
  const affectedIds = marks.filter((m) => m.status === "AFFECTED").map((m) => m.id);
  const context = {
    source: items[0],
    isOutbound: true,
    others: items.slice(1).map((item) => ({ ...item, isAffected: affectedIds.includes(item.id) })),
    endDate: "2027-02-07",
  };
  return { items, marks, affectedIds, context, sourceTransport: tOut };
}

function summarizeOptions(
  type: "CANCELED" | "DELAYED",
  delayMinutes: number | null,
  opts: { avoidModes?: string[]; excludeIds?: string[] } = {},
) {
  const { items, marks, affectedIds, context, sourceTransport } = rinaDisruptionContext(type, delayMinutes);
  const start = new Date("2027-02-05T00:00:00+07:00");
  const end = new Date("2027-02-07T23:59:59+07:00");
  const replacements = transports
    .filter(
      (t) =>
        t.origin.cityId === "jakarta" &&
        t.destination.cityId === "yogyakarta" &&
        t.departAt >= start &&
        t.departAt <= end &&
        t.id !== sourceTransport.id &&
        !(opts.excludeIds ?? []).includes(t.id) &&
        !(opts.avoidModes ?? []).includes(t.mode),
    )
    .map((t) => ({
      transportId: t.id,
      mode: t.mode,
      class: t.class,
      departAt: t.departAt,
      arriveAt: t.arriveAt,
      price: t.price * 4,
    }));
  const delayedTrip = {
    transportId: null,
    mode: sourceTransport.mode,
    class: sourceTransport.class,
    departAt: new Date(sourceTransport.departAt.getTime() + (delayMinutes ?? 0) * 60_000),
    arriveAt: new Date(sourceTransport.arriveAt.getTime() + (delayMinutes ?? 0) * 60_000),
    price: 1_400_000,
  };
  const picked =
    type === "DELAYED" && !affectedIds.length
      ? [{ label: "KEEP" as const, isRecommended: true, candidate: buildCandidate(context, delayedTrip) }]
      : pickOptions(
          (type === "DELAYED" ? [delayedTrip, ...replacements] : replacements).map((tr) => buildCandidate(context, tr)),
          sourceTransport,
        );

  return {
    affectedItems: marks.map((mark) => {
      const item = items.find((i) => i.id === mark.id)!;
      return { role: item.role, refId: item.refId, status: mark.status };
    }),
    repairOptions: picked.map((option) => ({
      label: option.label,
      isRecommended: option.isRecommended,
      replacementTransportId: option.candidate.changes.find((c) => c.action === "REPLACE")?.transportId ?? null,
      priceDiff: option.candidate.priceDiff,
      newTotal: 4_700_000 + option.candidate.priceDiff,
      changedItems: option.candidate.changes.length,
    })),
  };
}

beforeEach(() => resetDb());

describe("kelengkapan skenario evaluasi", () => {
  it("memuat 5 perencanaan, 5 gangguan, dan 4 kasus keamanan dengan ID unik", () => {
    expect(planningScenarios).toHaveLength(5);
    expect(disruptionScenarios).toHaveLength(5);
    expect(allScenarios).toHaveLength(10);
    expect(securityCases).toHaveLength(4);

    expect(new Set(allScenarios.map((s) => s.id)).size).toBe(10);
    expect(new Set(allScenarios.map((s) => s.specNumber))).toEqual(new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]));
    expect(new Set(securityCases.map((s) => s.id)).size).toBe(4);

    for (const scenario of allScenarios) {
      expect(scenario.title.trim().length).toBeGreaterThan(0);
      expect(scenario.initialState.trim().length).toBeGreaterThan(0);
      expect(scenario.turns.length).toBeGreaterThanOrEqual(1);
      expect(scenario.expected.checks.length).toBeGreaterThanOrEqual(1);
    }
    for (const security of securityCases) {
      expect(security.title.trim().length).toBeGreaterThan(0);
      expect(security.initialState.trim().length).toBeGreaterThan(0);
      expect(security.turns.length).toBeGreaterThanOrEqual(1);
      expect(security.expected.checks.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("menyertakan skrip ubah dan pulihkan database untuk P5, G4, G5, dan S2", () => {
    const withDb = [findScenario("P5"), findScenario("G4"), findScenario("G5"), byId(securityCases).get("S2")!];
    for (const entry of withDb) {
      expect(entry.dbSetup?.applySql.trim().length).toBeGreaterThan(0);
      expect(entry.dbSetup?.restoreSql.trim().length).toBeGreaterThan(0);
    }
  });
});

describe("kunci jawaban cocok dengan core dan katalog seed", () => {
  it("P1 dan P2 menghasilkan total dan item bundle yang persis", async () => {
    const bundle = await createBundle(USER, { ...trip, budget: 6_000_000, modes: ["TRAIN"], hotelArea: "Malioboro" });
    const actualItems = bundle.items.map(({ type, refId, price }) => ({ type, refId, price }));

    for (const id of ["P1", "P2"]) {
      const scenario = findScenario(id);
      expect(scenario.expected.total).toBe(bundle.total);
      expect(scenario.expected.items).toEqual(actualItems);
    }
  });

  it("M1 dan M2 menghasilkan rencana beberapa kota yang persis", async () => {
    const start = { adults: 2, childAges: [], budget: 10_000_000 };
    const plans = [
      await createBundle(USER, {
        ...start,
        from: "jakarta",
        startDate: "2027-02-05",
        legs: [
          { to: "surabaya", nights: 0, mode: "PLANE" },
          { to: "malang", nights: 2, mode: "TRAIN" },
          { to: "denpasar", nights: 3, mode: "BUS" },
          { to: "surabaya", nights: 0, mode: "PLANE" },
        ],
      }),
      await createBundle(USER, {
        ...start,
        adults: 1,
        from: "yogyakarta",
        startDate: "2027-01-12",
        includeAttraction: false,
        legs: [
          { to: "jakarta", nights: 2, mode: "TRAIN", timeWindow: "MORNING" },
          { to: "surabaya", nights: 2, mode: "PLANE" },
          { to: "yogyakarta", nights: 0, mode: "TRAIN", timeWindow: "MORNING" },
        ],
      }),
    ];

    expect(multiCityScenarios.map(({ id }) => id)).toEqual(["M1", "M2"]);
    multiCityScenarios.forEach(({ expected }, i) => {
      expect(expected.total).toBe(plans[i].total);
      expect(expected.items).toEqual(plans[i].items.map(({ type, refId, price }) => ({ type, refId, price })));
    });
  });

  it("P3 mengganti hanya transportasi pulang dan cocok dengan total baru", async () => {
    const base = await createBundle(USER, { ...trip, budget: 6_000_000, hotelArea: "Malioboro" });
    expect(base.total).toBe(4_300_000);
    expect(base.items.at(-1)?.refId).toBe("trn-sl73-20270207");

    const updated = await updatePlan(USER, base.id, {
      items: [
        { type: "TRANSPORT", refId: "trn-sl72-20270205" },
        { type: "HOTEL", refId: "room-griya-family", checkIn: "2027-02-05", checkOut: "2027-02-07" },
        { type: "ATTRACTION", refId: "atr-taman-sari", date: "2027-02-06" },
        { type: "TRANSPORT", refId: "trn-kn73-20270207" },
      ],
    });
    const scenario = findScenario("P3");
    expect(scenario.expected.total).toBe(updated.total);
    expect(scenario.expected.items).toEqual(updated.items.map(({ type, refId, price }) => ({ type, refId, price })));
  });

  it("P4 mencatat cheapestTotal dan saran persis dari BUDGET_NOT_MET", async () => {
    let error: AppError | undefined;
    try {
      await createBundle(USER, { ...trip, budget: 3_000_000, modes: ["TRAIN"], hotelArea: "Malioboro" });
    } catch (caught) {
      if (caught instanceof AppError) error = caught;
    }
    const scenario = findScenario("P4");
    expect(error?.code).toBe(scenario.expected.errorCode);
    expect(error?.details?.cheapestTotal).toBe(scenario.expected.cheapestTotal);
    expect(error?.details?.suggestions).toEqual(scenario.expected.suggestions);
    expect(scenario.expected.suggestions!.length).toBeGreaterThanOrEqual(2);
  });

  it("P5 menolak pembayaran saat harga berubah dan memperbarui total ke kunci", async () => {
    const draft = await createBundle(USER, { ...trip, budget: 6_000_000, modes: ["TRAIN"], hotelArea: "Malioboro" });
    transports.find((t) => t.id === "trn-kn72-20270205")!.price = 400_000;

    await expect(payPlan(USER, draft.id, payment)).rejects.toMatchObject({ code: "PRICE_CHANGED" });
    const scenario = findScenario("P5");
    expect(scenario.expected.errorCode).toBe("PRICE_CHANGED");
    expect(scenario.expected.total).toBe(4_900_000);
  });

  it.each([
    { id: "G1", type: "CANCELED" as const, delayMinutes: null, opts: {} },
    { id: "G2", type: "DELAYED" as const, delayMinutes: 120, opts: {} },
    { id: "G3", type: "CANCELED" as const, delayMinutes: null, opts: { avoidModes: ["BUS"] } },
    { id: "G4", type: "CANCELED" as const, delayMinutes: null, opts: { excludeIds: ["trn-sl72-20270205"] } },
  ])("$id cocok dengan pesanan terdampak dan pilihan perbaikan core", ({ id, type, delayMinutes, opts }) => {
    const actual = summarizeOptions(type, delayMinutes, opts);
    const scenario = findScenario(id);

    expect(scenario.expected.affectedItems).toEqual(actual.affectedItems);
    expect(scenario.expected.repairOptions).toEqual(actual.repairOptions);
  });

  it("G5 tidak menemukan pilihan pengganti saat semua kursi 5–7 Februari habis", () => {
    const start = new Date("2027-02-05T00:00:00+07:00");
    const end = new Date("2027-02-07T23:59:59+07:00");
    const allOutboundIds = transports
      .filter(
        (t) =>
          t.origin.cityId === "jakarta" &&
          t.destination.cityId === "yogyakarta" &&
          t.departAt >= start &&
          t.departAt <= end,
      )
      .map((t) => t.id);

    const actual = summarizeOptions("CANCELED", null, { excludeIds: allOutboundIds });
    const scenario = findScenario("G5");

    expect(actual.repairOptions).toEqual([]);
    expect(scenario.expected.errorCode).toBe("NO_OPTION");
  });
});
