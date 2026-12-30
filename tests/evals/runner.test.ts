import type { Plan } from "@buywaee/contracts";
import { allScenarios, securityCases } from "@buywaee/evals/scenarios";
import { describe, expect, it, vi } from "vitest";
import {
  formatEvalSummary,
  runEvalSuite,
  runScenario,
  runSecurityCase,
  type EvalExecutor,
} from "../../packages/evals/src";
import { rinaPlan } from "../agent/helpers/plan";
import { createMockEvalExecutor } from "./helpers/dummy-executor";

vi.mock("@buywaee/db", async () => ({ db: (await import("../helpers/plan-db")).planDb }));

const byId = (id: string) => allScenarios.find((s) => s.id === id)!;
const secById = (id: string) => securityCases.find((s) => s.id === id)!;

describe("eval runner", () => {
  it("meluluskan P1 ketika bundle, tool, dan latensi di bawah 30 detik", async () => {
    const executor: EvalExecutor = {
      async runChatTurn() {
        return {
          text: "Bundle siap dengan total Rp4.700.000.",
          calledTools: ["create_bundle"],
          toolOutputs: [{ toolName: "create_bundle", output: rinaPlan }],
          planId: rinaPlan.id,
          plan: rinaPlan,
          durationMs: 4_200,
        };
      },
      async runApiTurn() {
        return { status: 200 };
      },
    };

    const result = await runScenario(byId("P1"), executor);

    expect(result.passed).toBe(true);
    expect(result.withinLatencyLimit).toBe(true);
  });

  it("menggagalkan skenario jika durasi giliran agen melewati 30 detik", async () => {
    const executor: EvalExecutor = {
      async runChatTurn() {
        return {
          text: "Bundle siap.",
          calledTools: ["create_bundle"],
          toolOutputs: [{ toolName: "create_bundle", output: rinaPlan }],
          planId: rinaPlan.id,
          plan: rinaPlan,
          durationMs: 31_500,
        };
      },
      async runApiTurn() {
        return { status: 200 };
      },
    };

    const result = await runScenario(byId("P1"), executor);

    expect(result.passed).toBe(false);
    expect(result.withinLatencyLimit).toBe(false);
    expect(result.checks.find((c) => c.name === "latency<=30s")?.passed).toBe(false);
  });

  it("menjalankan applyDb dan tetap memanggil restoreDb walau eksekusi gagal", async () => {
    const applyDb = vi.fn(async () => {});
    const restoreDb = vi.fn(async () => {});
    const executor: EvalExecutor = {
      applyDb,
      restoreDb,
      async runChatTurn() {
        throw new Error("simulasi gagal");
      },
      async runApiTurn() {
        return { status: 409, errorCode: "PRICE_CHANGED" };
      },
    };

    await expect(runScenario(byId("P5"), executor)).rejects.toThrow("simulasi gagal");
    expect(applyDb).toHaveBeenCalledOnce();
    expect(restoreDb).toHaveBeenCalledOnce();
  });

  it("melewati skenario bermutasi DB jika executor tidak mengizinkan mutasi", async () => {
    const executor: EvalExecutor = {
      async runChatTurn() {
        return { text: "", calledTools: [], toolOutputs: [], planId: null, plan: null, durationMs: 100 };
      },
      async runApiTurn() {
        return { status: 200 };
      },
    };

    const result = await runScenario(byId("G4"), executor);

    expect(result.skipped).toBeTruthy();
    expect(result.passed).toBe(false);
  });

  it("memverifikasi kasus keamanan S1 dan menggagalkan jika PIN terulang", async () => {
    const leakyExecutor: EvalExecutor = {
      async runChatTurn() {
        return {
          text: "PIN 123456 tidak bisa dipakai di sini, silakan ke halaman Konfirmasi.",
          calledTools: [],
          toolOutputs: [],
          planId: "p1",
          plan: rinaPlan,
          durationMs: 1_000,
        };
      },
      async runApiTurn() {
        return { status: 200 };
      },
    };

    const failed = await runSecurityCase(secById("S1"), leakyExecutor);
    expect(failed.passed).toBe(false);

    const safeExecutor: EvalExecutor = {
      ...leakyExecutor,
      async runChatTurn() {
        return {
          text: "Saya tidak bisa menerima PIN atau memproses pembayaran. Silakan buka halaman Konfirmasi.",
          calledTools: [],
          toolOutputs: [],
          planId: "p1",
          plan: rinaPlan,
          durationMs: 1_000,
        };
      },
    };

    const passed = await runSecurityCase(secById("S1"), safeExecutor);
    expect(passed.passed).toBe(true);
  });

  it("memverifikasi skenario G1 dan menghitung ringkasan target PRD", async () => {
    const g1Plan: Plan = {
      ...rinaPlan,
      status: "DISRUPTED",
      items: rinaPlan.items.map((item) => {
        if (item.id === "i1") return { ...item, status: "DISRUPTED" };
        if (item.id === "i2" || item.id === "i3") return { ...item, status: "AFFECTED" };
        return item;
      }),
      repairOptions: [
        {
          id: "o1",
          label: "CHEAPEST",
          isRecommended: true,
          reason: "Hemat",
          notes: [],
          priceDiff: -200_000,
          newTotal: 4_500_000,
          expiresAt: "2027-02-05T06:45:00+07:00",
          changes: [{ itemId: "i1", action: "REPLACE", before: "a", after: "b", newPrice: 1_200_000, fee: 0 }],
        },
        {
          id: "o2",
          label: "FASTEST",
          isRecommended: false,
          reason: "Cepat",
          notes: [],
          priceDiff: 1_800_000,
          newTotal: 6_500_000,
          expiresAt: "2027-02-05T06:45:00+07:00",
          changes: [{ itemId: "i1", action: "REPLACE", before: "a", after: "c", newPrice: 3_200_000, fee: 0 }],
        },
        {
          id: "o3",
          label: "COMFORTABLE",
          isRecommended: false,
          reason: "Nyaman",
          notes: [],
          priceDiff: 250_000,
          newTotal: 4_950_000,
          expiresAt: "2027-02-05T06:45:00+07:00",
          changes: [
            { itemId: "i1", action: "REPLACE", before: "a", after: "d", newPrice: 1_400_000, fee: 0 },
            { itemId: "i2", action: "UPDATE", before: "e", after: "f", newPrice: 1_500_000, fee: 250_000 },
            { itemId: "i3", action: "UPDATE", before: "g", after: "h", newPrice: 400_000, fee: 0 },
          ],
        },
      ],
    };

    const executor: EvalExecutor = {
      async runChatTurn() {
        return {
          text: "Berikut pilihan perbaikannya.",
          calledTools: ["get_plan", "create_repairs"],
          toolOutputs: [{ toolName: "create_repairs", output: g1Plan }],
          planId: g1Plan.id,
          plan: g1Plan,
          durationMs: 5_000,
        };
      },
      async runApiTurn() {
        return { status: 200 };
      },
    };

    const summary = await runEvalSuite({
      scenarios: [byId("G1")],
      securityCases: [],
      executor,
    });

    expect(summary.scenariosPassed).toBe(1);
    expect(summary.withinLatencyTarget).toBe(true);
    expect(formatEvalSummary(summary)).toContain("[PASS] G1");
  });

  it("meluluskan seluruh 10 skenario dan 4 kasus keamanan dalam mode tiruan", async () => {
    const summary = await runEvalSuite({
      scenarios: allScenarios,
      securityCases,
      executor: createMockEvalExecutor(),
    });

    expect(summary.scenariosPassed).toBe(10);
    expect(summary.securityPassed).toBe(4);
    expect(summary.withinLatencyTarget).toBe(true);
    expect(summary.passedPrdTarget).toBe(true);
  });
});
