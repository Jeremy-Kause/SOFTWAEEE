import { isInTimeWindow } from "@buywaee/core";
import { describe, expect, it } from "vitest";

describe("isInTimeWindow", () => {
  it.each([
    ["MORNING", "04:59", false],
    ["MORNING", "05:00", true],
    ["MORNING", "11:59", true],
    ["MORNING", "12:00", false],
    ["AFTERNOON", "12:00", true],
    ["AFTERNOON", "17:59", true],
    ["EVENING", "18:00", true],
    ["EVENING", "23:59", true],
    ["EVENING", "00:00", false],
  ] as const)("%s untuk berangkat %s: %s", (timeWindow, clock, expected) => {
    expect(isInTimeWindow(`2027-02-05T${clock}:00+08:00`, timeWindow)).toBe(expected);
  });
});
