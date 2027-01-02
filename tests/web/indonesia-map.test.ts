// Pengujian proyeksi peta Indonesia dan bingkai peta yang mengikuti rute serta ukuran wadahnya.
import { describe, expect, it } from "vitest";
import { arcBetween, frameMap, MAP_HEIGHT, MAP_WIDTH, project } from "@/lib/indonesia-map";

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

describe("frameMap", () => {
  const jakarta = project(106.83, -6.18);
  const surabaya = project(112.75, -7.26);
  const malang = project(112.63, -7.97);
  const jayapura = project(140.7, -2.5);
  const bandaAceh = project(95.3, 5.5);
  const panel = { width: 990, height: 360 };

  // Jarak titik ke tepi wadah dalam piksel
  function margins(points: { x: number; y: number }[], size: typeof panel) {
    const box = frameMap(points, size);
    const scale = size.width / box.width;
    const xs = points.map(({ x }) => (x - box.x) * scale);
    const ys = points.map(({ y }) => (y - box.y) * scale);
    return {
      left: Math.min(...xs),
      right: size.width - Math.max(...xs),
      top: Math.min(...ys),
      bottom: size.height - Math.max(...ys),
    };
  }

  it.each([
    ["rute di Jawa", [jakarta, surabaya], panel],
    ["Aceh sampai Papua", [bandaAceh, jayapura], panel],
    ["wadah sempit", [jakarta, surabaya, malang], { width: 340, height: 210 }],
  ])("menyisakan ruang untuk nama kota di semua sisi: %s", (_case, points, size) => {
    const { left, right, top, bottom } = margins(points, size);

    expect(Math.min(left, right)).toBeGreaterThanOrEqual(56);
    expect(top).toBeGreaterThanOrEqual(44);
    expect(bottom).toBeGreaterThanOrEqual(44);
  });

  it("memakai perbandingan sisi yang sama dengan wadahnya, supaya peta tidak gepeng", () => {
    const box = frameMap([jakarta, surabaya], panel);

    expect(box.width / box.height).toBeCloseTo(panel.width / panel.height, 6);
  });

  it("tetap di dalam batas gambar selama bingkainya muat", () => {
    const box = frameMap([{ x: 60, y: 100 }, { x: 200, y: 120 }], panel, { minWidth: 400, left: 50, right: 950 });

    expect(box.x).toBe(50);
    expect(box.width).toBe(400);
  });

  it("tidak memperbesar rute yang sangat pendek secara berlebihan", () => {
    expect(frameMap([surabaya, malang], panel).width).toBeGreaterThanOrEqual(120);
  });
});

describe("arcBetween", () => {
  it("melengkung ke sisi berlawanan untuk arah sebaliknya, supaya pergi dan pulang tidak bertumpuk", () => {
    const [west, east] = [{ x: 0, y: 100 }, { x: 100, y: 100 }];

    expect(arcBetween(west, east, 0.2).middle).toEqual({ x: 50, y: 90 });
    expect(arcBetween(east, west, 0.2).middle).toEqual({ x: 50, y: 110 });
  });
});
