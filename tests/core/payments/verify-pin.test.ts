import { verifyPin } from "@buywaee/core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { profiles, resetDb } from "../../helpers/plan-db";
import { OTHER_USER, PIN, USER } from "../../helpers/rina";

vi.mock("@buywaee/db", async () => ({ db: (await import("../../helpers/plan-db")).planDb }));

const attempt = (pin: string, userId = USER) =>
  verifyPin(userId, pin).then(
    () => "benar",
    ({ code, details }) => ({ code, ...details }),
  );
const LOCKED = { code: "PIN_LOCKED", lockedUntil: "2026-12-29T10:15:00+07:00" };

beforeEach(() => {
  resetDb();
  vi.useFakeTimers({ now: new Date("2026-12-29T10:00:00+07:00"), toFake: ["Date"] }); // jam server
  vi.stubEnv("DEMO_NOW", "2027-02-05T06:00:00+07:00");
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe("verifyPin", () => {
  it("menerima PIN yang benar dan mengulang hitungan salah", async () => {
    await attempt("000000");

    expect(await attempt(PIN)).toBe("benar");
    expect(profiles[0].pinAttempts).toBe(0);
  });

  it("menyebut sisa percobaan, lalu mengunci 15 menit pada kesalahan ketiga", async () => {
    expect(await attempt("000000")).toEqual({ code: "PIN_WRONG", attemptsLeft: 2 });
    expect(await attempt("000000")).toEqual({ code: "PIN_WRONG", attemptsLeft: 1 });
    expect(await attempt("000000")).toEqual(LOCKED);
  });

  it("menolak PIN yang benar selama terkunci, dan akun lain tidak ikut terkunci", async () => {
    for (let i = 0; i < 3; i++) await attempt("000000");

    vi.setSystemTime(new Date("2026-12-29T10:14:59+07:00"));

    expect(await attempt(PIN)).toEqual(LOCKED);
    expect(await attempt(PIN, OTHER_USER)).toBe("benar");
  });

  it("memberi 3 kesempatan baru setelah kunci lewat", async () => {
    for (let i = 0; i < 3; i++) await attempt("000000");

    vi.setSystemTime(new Date("2026-12-29T10:15:00+07:00"));

    expect(await attempt("000000")).toEqual({ code: "PIN_WRONG", attemptsLeft: 2 });
    expect(await attempt(PIN)).toBe("benar");
  });

  it("tetap mengunci kalau tebakan dikirim bersamaan", async () => {
    const results = await Promise.all(["000000", "111111", "222222", PIN].map((pin) => attempt(pin)));

    expect(results.at(-1)).toEqual(LOCKED);
  });
});
