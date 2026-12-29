import { randomUUID } from "node:crypto";
import { streamAgent } from "@buywaee/agent";
import { createPlan, markAffected } from "@buywaee/core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { plans, resetDb, transports } from "../helpers/plan-db";
import { manualPlan, USER } from "../helpers/rina";
import { mockModel } from "./helpers/mock-model";
import { readAll } from "./helpers/run-agent";

type DisruptionRow = {
  id: string;
  planItemId: string;
  type: "CANCELED" | "DELAYED";
  delayMinutes: number | null;
  reason: string;
  status: "OPEN" | "RESOLVED";
  options: RepairOptionRow[];
};

type RepairOptionRow = {
  id: string;
  disruptionId: string;
  label: string;
  isRecommended: boolean;
  reason: string;
  notes: string[];
  priceDiff: number;
  status: "PROPOSED" | "APPROVED" | "REJECTED";
  expiresAt: Date;
  changes: {
    planItemId: string;
    action: "REPLACE" | "UPDATE";
    transportId: string | null;
    startAt: Date | null;
    endAt: Date | null;
    newPrice: number;
    fee: number;
    transport: (typeof transports)[number] | null;
    planItem: unknown;
  }[];
};

const { disruptions, repairOptions } = vi.hoisted(() => ({
  disruptions: [] as DisruptionRow[],
  repairOptions: [] as RepairOptionRow[],
}));

vi.mock("@buywaee/db", async () => {
  const { planDb } = await import("../helpers/plan-db");
  const findItem = (itemId: string) => plans.flatMap((plan) => plan.items).find((item) => item.id === itemId)!;
  const proposedOnly = <T extends { items?: Array<{ disruptions?: object[] }> } | null>(plan: T): T =>
    plan && {
      ...plan,
      items: plan.items?.map((item) => ({
        ...item,
        disruptions: (item.disruptions as DisruptionRow[] | undefined)
          ?.filter((d) => d.status === "OPEN")
          .map((d) => ({ ...d, options: d.options.filter((o) => o.status === "PROPOSED") })),
      })),
    };
  const localDb = {
    ...planDb,
    plan: {
      ...planDb.plan,
      findFirst: vi.fn(async (args: Parameters<typeof planDb.plan.findFirst>[0]) =>
        proposedOnly(await planDb.plan.findFirst(args)),
      ),
      findUniqueOrThrow: vi.fn(async (args: Parameters<typeof planDb.plan.findUniqueOrThrow>[0]) =>
        proposedOnly(await planDb.plan.findUniqueOrThrow(args)),
      ),
    },
    disruption: {
      updateMany: vi.fn(async ({ where }: { where: { id: string; status: string } }) => ({
        count: disruptions.filter((row) => row.id === where.id && row.status === where.status).length,
      })),
    },
    repairOption: {
      updateMany: vi.fn(
        async ({ where, data }: { where: { disruptionId: string; status: string }; data: { status: "REJECTED" } }) => {
          const found = repairOptions.filter((row) => row.disruptionId === where.disruptionId && row.status === where.status);
          found.forEach((row) => (row.status = data.status));
          return { count: found.length };
        },
      ),
      create: vi.fn(
        async ({
          data,
        }: {
          data: Omit<RepairOptionRow, "id" | "changes"> & {
            changes: { create: Omit<RepairOptionRow["changes"][number], "transport" | "planItem">[] };
          };
        }) => {
          const row: RepairOptionRow = {
            id: randomUUID(),
            disruptionId: data.disruptionId,
            label: data.label,
            isRecommended: data.isRecommended,
            reason: data.reason,
            notes: data.notes,
            priceDiff: data.priceDiff,
            status: data.status,
            expiresAt: data.expiresAt,
            changes: data.changes.create.map((change) => {
              const planItem = findItem(change.planItemId);
              const transport = change.transportId
                ? (transports.find((t) => t.id === change.transportId) ?? null)
                : null;
              return {
                ...change,
                transport,
                planItem: {
                  ...planItem,
                  transport: transports.find((t) => t.id === planItem.transportId) ?? null,
                },
              };
            }),
          };
          repairOptions.push(row);
          const disruption = disruptions.find((d) => d.id === data.disruptionId);
          if (disruption) disruption.options.push(row);
          return row;
        },
      ),
    },
    $transaction: vi.fn(async (run: (tx: unknown) => unknown) => run(localDb)),
  };
  return { db: localDb };
});

async function seedDisruptedPlan(type: "CANCELED" | "DELAYED", delayMinutes: number | null = null) {
  const created = await createPlan(USER, manualPlan);
  const raw = plans[0];
  raw.status = "DISRUPTED";
  const outbound = raw.items.find((item) => item.transportId === "trn-kn72-20270205")!;
  const marks = markAffected(
    raw.items.map((item) => ({
      id: item.id,
      type: item.type as "TRANSPORT" | "HOTEL" | "ATTRACTION",
      status: item.status as "ACTIVE",
      dependsOnItemId: item.dependsOnItemId ?? null,
      startAt: item.startAt,
      endAt: item.endAt,
    })),
    { itemId: outbound.id, type, delayMinutes },
  );
  for (const mark of marks) {
    const target = raw.items.find((item) => item.id === mark.id)!;
    target.status = mark.status;
    target.statusReason = mark.statusReason;
  }
  const disruption: DisruptionRow = {
    id: randomUUID(),
    planItemId: outbound.id,
    type,
    delayMinutes,
    reason: type === "CANCELED" ? "Banjir di jalur kereta" : "Gangguan persinyalan",
    status: "OPEN",
    options: [],
  };
  outbound.disruptions.push(disruption);
  disruptions.push(disruption);
  return { planId: created.id, raw, disruption };
}

const runWithCore = async (model: ReturnType<typeof mockModel>, message: string) => {
  const chunks = await readAll(streamAgent({ model, userId: USER, messages: [{ role: "user", content: message }] }));
  const outputs = chunks.flatMap((chunk) => (chunk.type === "tool-output-available" ? [chunk.output] : []));
  return { chunks, outputs, types: chunks.map((chunk) => chunk.type) };
};

beforeEach(() => {
  resetDb();
  disruptions.length = 0;
  repairOptions.length = 0;
});

describe("alur gangguan dan perbaikan lewat streamAgent (SPEC 6–10)", () => {
  it("G1: kereta pergi dibatalkan menghasilkan 3 pilihan tanpa mengubah pesanan", async () => {
    const { planId, raw } = await seedDisruptedPlan("CANCELED");
    const model = mockModel(
      { calls: [{ tool: "get_plan", input: { planId } }] },
      { calls: [{ tool: "create_repairs", input: { planId } }] },
      { text: ["Pilihan perbaikan siap. Belum ada pesanan yang berubah."] },
    );

    const { chunks, outputs } = await runWithCore(model, "Kereta pergiku dibatalkan.");

    const repaired = outputs[1] as {
      id: string;
      status: string;
      repairOptions: Array<{ label: string; isRecommended: boolean; priceDiff: number; newTotal: number }>;
    };
    expect(repaired.status).toBe("DISRUPTED");
    expect(repaired.repairOptions).toHaveLength(3);
    expect(repaired.repairOptions.map((o) => ({ label: o.label, isRecommended: o.isRecommended, priceDiff: o.priceDiff, newTotal: o.newTotal }))).toEqual([
      { label: "CHEAPEST", isRecommended: true, priceDiff: -200_000, newTotal: 4_500_000 },
      { label: "FASTEST", isRecommended: false, priceDiff: 1_800_000, newTotal: 6_500_000 },
      { label: "COMFORTABLE", isRecommended: false, priceDiff: 250_000, newTotal: 4_950_000 },
    ]);
    expect(raw.status).toBe("DISRUPTED");
    expect(chunks.filter((chunk) => chunk.type === "data-plan")).toEqual([{ type: "data-plan", data: { planId } }]);
  });

  it("G2: kereta terlambat 120 menit tanpa dampak menghasilkan pilihan KEEP", async () => {
    const { planId } = await seedDisruptedPlan("DELAYED", 120);
    const model = mockModel(
      { calls: [{ tool: "create_repairs", input: { planId } }] },
      { text: ["Tidak ada pesanan lain yang terdampak. Tersedia pilihan tetap naik kereta yang sama."] },
    );

    const { outputs } = await runWithCore(model, "Kereta pergiku terlambat 2 jam.");

    const repaired = outputs[0] as {
      repairOptions: Array<{ label: string; isRecommended: boolean; priceDiff: number; newTotal: number; changes: unknown[] }>;
    };
    expect(repaired.repairOptions).toHaveLength(1);
    expect(repaired.repairOptions[0]).toMatchObject({
      label: "KEEP",
      isRecommended: true,
      priceDiff: 0,
      newTotal: 4_700_000,
      changes: [],
    });
  });

  it("G3: jangan naik bus menyisakan tepat 2 pilihan tanpa bus", async () => {
    const { planId } = await seedDisruptedPlan("CANCELED");
    const model = mockModel(
      { calls: [{ tool: "create_repairs", input: { planId, avoidModes: ["BUS"] } }] },
      { text: ["Tersedia 2 pilihan tanpa bus."] },
    );

    const { outputs } = await runWithCore(model, "Jangan naik bus, cari pilihan lain.");

    const repaired = outputs[0] as {
      repairOptions: Array<{ label: string; isRecommended: boolean; priceDiff: number; newTotal: number }>;
    };
    expect(repaired.repairOptions).toHaveLength(2);
    expect(repaired.repairOptions.map((o) => ({ label: o.label, isRecommended: o.isRecommended, priceDiff: o.priceDiff, newTotal: o.newTotal }))).toEqual([
      { label: "CHEAPEST", isRecommended: true, priceDiff: 250_000, newTotal: 4_950_000 },
      { label: "FASTEST", isRecommended: false, priceDiff: 1_800_000, newTotal: 6_500_000 },
    ]);
  });

  it("G4: pilihan kedaluwarsa dan kursi SL 72 habis mengganti pilihan lama dengan opsi baru", async () => {
    const { planId } = await seedDisruptedPlan("CANCELED");
    const firstModel = mockModel({ calls: [{ tool: "create_repairs", input: { planId } }] }, { text: ["Opsi awal."] });
    await runWithCore(firstModel, "Kereta dibatalkan.");
    const firstOptionIds = repairOptions.map((row) => row.id);
    repairOptions.forEach((row) => (row.expiresAt = new Date(Date.now() - 60_000)));
    transports.find((t) => t.id === "trn-sl72-20270205")!.seatsLeft = 2;

    const retryModel = mockModel({ calls: [{ tool: "create_repairs", input: { planId } }] }, { text: ["Opsi baru."] });
    const { outputs } = await runWithCore(retryModel, "Pilihan tadi kedaluwarsa dan kursi habis.");

    const repaired = outputs[0] as {
      repairOptions: Array<{ label: string; isRecommended: boolean; priceDiff: number; newTotal: number }>;
    };
    expect(repairOptions.filter((row) => firstOptionIds.includes(row.id)).every((row) => row.status === "REJECTED")).toBe(true);
    expect(repaired.repairOptions.map((o) => ({ label: o.label, isRecommended: o.isRecommended, priceDiff: o.priceDiff, newTotal: o.newTotal }))).toEqual([
      { label: "CHEAPEST", isRecommended: true, priceDiff: 50_000, newTotal: 4_750_000 },
      { label: "FASTEST", isRecommended: false, priceDiff: 1_800_000, newTotal: 6_500_000 },
      { label: "COMFORTABLE", isRecommended: false, priceDiff: 250_000, newTotal: 4_950_000 },
    ]);
  });

  it("G5: semua kursi habis mengembalikan NO_OPTION tanpa data-plan dan rencana tetap DISRUPTED", async () => {
    const { planId, raw } = await seedDisruptedPlan("CANCELED");
    const from = new Date("2027-02-05T00:00:00+07:00");
    const to = new Date("2027-02-08T00:00:00+07:00");
    for (const row of transports) {
      if (row.origin.cityId === "jakarta" && row.destination.cityId === "yogyakarta" && row.departAt >= from && row.departAt < to) {
        row.seatsLeft = 0;
      }
    }
    const model = mockModel(
      { calls: [{ tool: "create_repairs", input: { planId } }] },
      { text: ["Tidak ada pengganti yang cocok. Kamu bisa memilih pengembalian dana."] },
    );

    const { outputs, types } = await runWithCore(model, "Carikan pengganti.");

    expect(outputs[0]).toMatchObject({ error: { code: "NO_OPTION" } });
    expect(types).not.toContain("data-plan");
    expect(raw.status).toBe("DISRUPTED");
  });
});
