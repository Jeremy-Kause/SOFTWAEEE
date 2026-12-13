import { expect, test, vi } from "vitest";
import { getCurrentTime } from "./current-time";

test("memakai DEMO_NOW kalau diisi", () => {
  vi.stubEnv("DEMO_NOW", "2026-12-20T09:00:00+07:00");
  expect(getCurrentTime()).toEqual({ now: "2026-12-20T09:00:00+07:00" });
  vi.unstubAllEnvs();
});
