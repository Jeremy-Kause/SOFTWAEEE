import { demoNow, isUuid, serverNow } from "@buywaee/core";
import { afterEach, describe, expect, it } from "vitest";

const originalDemoNow = process.env.DEMO_NOW;

afterEach(() => {
  if (originalDemoNow === undefined) delete process.env.DEMO_NOW;
  else process.env.DEMO_NOW = originalDemoNow;
});

describe("clock", () => {
  it("demoNow membaca DEMO_NOW valid dan jatuh ke waktu sekarang saat kosong atau tidak valid", () => {
    process.env.DEMO_NOW = "2027-01-10T09:00:00+07:00";
    expect(demoNow().toISOString()).toBe("2027-01-10T02:00:00.000Z");

    process.env.DEMO_NOW = "bukan-tanggal";
    const before = Date.now();
    const fallback = demoNow().getTime();
    expect(fallback).toBeGreaterThanOrEqual(before);

    delete process.env.DEMO_NOW;
    expect(demoNow().getTime()).toBeGreaterThanOrEqual(before);
  });

  it("serverNow selalu memakai jam server meski DEMO_NOW diisi", () => {
    process.env.DEMO_NOW = "2020-01-01T00:00:00Z";
    expect(serverNow().getUTCFullYear()).toBeGreaterThanOrEqual(2026);
  });

  it("isUuid hanya menerima format UUID yang valid", () => {
    expect(isUuid("00000000-0000-4000-8000-000000000001")).toBe(true);
    expect(isUuid("44444444-4444-4444-8444-444444444444")).toBe(true);
    expect(isUuid("p1")).toBe(false);
    expect(isUuid("bukan-uuid")).toBe(false);
  });
});
