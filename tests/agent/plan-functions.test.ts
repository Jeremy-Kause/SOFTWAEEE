import { describe, expect, it, vi } from "vitest";
import { rinaPlan } from "./helpers/plan";

const coreMocks = vi.hoisted(() => ({
  createBundle: vi.fn(async () => rinaPlan),
  getPlan: vi.fn(async () => rinaPlan),
  updatePlan: vi.fn(async () => rinaPlan),
  createRepairs: vi.fn(async () => []),
}));
vi.mock("@buywaee/core", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@buywaee/core")>()),
  ...coreMocks,
}));

const { corePlanFunctions } = await import("@buywaee/agent");

describe("corePlanFunctions", () => {
  it("meneruskan actor AGENT saat mengubah rencana lewat tool", async () => {
    const request = { items: [{ type: "TRANSPORT" as const, refId: "trn-kn72-20270205" }] };

    const result = await corePlanFunctions.updatePlan("u1", "p1", request);

    expect(coreMocks.updatePlan).toHaveBeenCalledWith("u1", "p1", request, "AGENT");
    expect(result).toEqual(rinaPlan);
  });

  it("membaca ulang rencana setelah createRepairs selesai", async () => {
    const order: string[] = [];
    coreMocks.createRepairs.mockImplementationOnce(async () => {
      order.push("createRepairs");
      return [];
    });
    coreMocks.getPlan.mockImplementationOnce(async () => {
      order.push("getPlan");
      return rinaPlan;
    });
    const request = { avoidModes: ["BUS" as const] };

    const result = await corePlanFunctions.createRepairs("u1", "p1", request);

    expect(coreMocks.createRepairs).toHaveBeenCalledWith("u1", "p1", request);
    expect(coreMocks.getPlan).toHaveBeenCalledWith("u1", "p1");
    expect(order).toEqual(["createRepairs", "getPlan"]);
    expect(result).toEqual(rinaPlan);
  });
});
