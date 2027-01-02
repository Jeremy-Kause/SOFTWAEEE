// Pengujian proyeksi peta Indonesia dan bagian peta yang difokuskan ke rute.
import { describe, expect, it } from "vitest";
import { focusBox, MAP_HEIGHT, MAP_WIDTH, project } from "@/lib/indonesia-map";

describe("project", () => {
  it("menempatkan ujung barat dan timur Indonesia di dalam kanvas", () => {
    const points = [project(95.3, 5.6), project(141, -9.1)];

    for (const { x, y } of points) {
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(MAP_WIDTH);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(MAP_HEIGHT);
    }
  });
});

describe("focusBox", () => {
  const contains = (box: ReturnType<typeof focusBox>, { x, y }: { x: number; y: number }) =>
    x >= box.x && x <= box.x + box.width && y >= box.y && y <= box.y + box.height;

  it.each([
    ["rute pendek", [project(112.75, -7.26), project(112.63, -7.97)]],
    ["Aceh sampai Papua", [project(95.3, 5.5), project(140.7, -2.5)]],
    ["di tepi kanvas", [project(140.7, -2.5), project(119.4, -5.1)]],
  ])("memuat semua titik dan tetap di dalam kanvas: %s", (_case, points) => {
    const box = focusBox(points);

    expect(points.every((point) => contains(box, point))).toBe(true);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(MAP_WIDTH);
    expect(box.y + box.height).toBeLessThanOrEqual(MAP_HEIGHT + 0.001);
  });
});
