// Garis pulau Indonesia yang disederhanakan (digambar sendiri dari perkiraan koordinat), proyeksi, dan bingkai peta rute.
type LonLat = [longitude: number, latitude: number];
export type MapPoint = { x: number; y: number };
export type MapBox = { x: number; y: number; width: number; height: number };

// Kanvas 1000 x 385 untuk bujur 94–142 dan lintang 7 sampai -11,5
export const MAP_WIDTH = 1000;
export const MAP_HEIGHT = 385;
const WEST = 94;
const NORTH = 7;
const UNITS_PER_DEGREE = MAP_WIDTH / 48;

export const project = (longitude: number, latitude: number): MapPoint => ({
  x: (longitude - WEST) * UNITS_PER_DEGREE,
  y: (NORTH - latitude) * UNITS_PER_DEGREE,
});

const ISLANDS: LonLat[][] = [
  // Sumatra
  [
    [95.3, 5.6], [96.1, 5.25], [97.5, 5.25], [98.3, 4.4], [98.7, 3.8], [99.7, 3.2], [100.4, 2.6], [101.5, 1.7],
    [102.2, 1.4], [103, 0.6], [103.8, 0], [103.5, -0.9], [104.3, -1.05], [104.9, -2.2], [105.6, -2.4], [106.05, -3],
    [105.85, -4.2], [105.9, -5.75], [105.3, -5.5], [104.6, -5.8], [103.9, -5.1], [102.8, -4.1], [102.2, -3.6],
    [101.4, -2.8], [100.9, -1.9], [100.35, -1], [99.8, -0.1], [99.1, 0.4], [98.8, 1.6], [98, 2.2], [97.4, 2.9],
    [96.9, 3.6], [96.2, 4.1], [95.5, 4.8], [95.2, 5.4],
  ],
  // Jawa dan Madura
  [
    [105.95, -5.95], [107.3, -5.95], [108.3, -6.25], [108.6, -6.75], [109.5, -6.85], [110.4, -6.95], [110.7, -6.45],
    [111, -6.45], [111.4, -6.7], [112.5, -6.9], [112.75, -7.2], [112.8, -7.55], [113.6, -7.7], [114.4, -7.75],
    [114.45, -8.2], [114.55, -8.7], [113.6, -8.5], [112.5, -8.4], [111.3, -8.3], [110.4, -8.1], [109.3, -7.75],
    [108.5, -7.8], [107.6, -7.6], [106.5, -7.4], [106.4, -6.95], [105.3, -6.8], [105.8, -6.4],
  ],
  [[112.75, -7.05], [113.5, -6.9], [114.05, -6.95], [113.7, -7.15], [113, -7.2]],
  // Kalimantan (bagian Indonesia)
  [
    [109.6, 2.05], [109.9, 1.5], [110.5, 0.9], [111.3, 1], [112.1, 1.4], [113, 1.5], [113.9, 1.4], [114.6, 1.6],
    [114.9, 2.3], [115.5, 2.9], [115.7, 3.8], [115.9, 4.3], [117, 4.3], [117.6, 4.15], [117.5, 3.5], [117.9, 2.9],
    [118, 2.1], [118.9, 1.1], [118, 0.8], [117.6, 0.5], [117.5, -0.5], [117, -1.2], [116.5, -1.7], [116.3, -2.6],
    [116, -3.6], [115, -4], [114.6, -4.15], [114.5, -3.5], [113.7, -3.35], [113, -3.1], [112, -3.4], [111.8, -3],
    [110.9, -3], [110.2, -2.7], [110.1, -1.6], [109.6, -0.9], [109.2, -0.2], [109, 0.5], [108.9, 1.2], [109.3, 1.85],
  ],
  // Sulawesi dan Buton
  [
    [125.15, 1.65], [124.5, 1.1], [123.5, 0.95], [122.5, 1.05], [121.5, 1.1], [120.9, 1.3], [120.3, 0.95],
    [119.9, 0.5], [119.75, -0.1], [119.85, -0.85], [119.5, -1.2], [119.3, -1.9], [119, -2.6], [118.8, -2.9],
    [119, -3.5], [119.5, -3.6], [119.6, -4.4], [119.45, -5.3], [119.6, -5.6], [120.4, -5.6], [120.3, -4.9],
    [120.4, -4], [120.35, -3.1], [120.9, -2.7], [121.1, -3.6], [121.5, -4.1], [121.6, -4.8], [122.3, -4.8],
    [122.8, -4.3], [122.6, -3.9], [122.3, -3.3], [121.9, -2.8], [121.4, -2], [122.3, -1.6], [122.8, -1], [123.4, -0.95],
    [122.8, -0.75], [121.7, -0.9], [121, -1.35], [120.7, -1.35], [120.15, -0.8], [120.05, 0], [120.3, 0.35],
    [121.2, 0.45], [122.2, 0.45], [123, 0.5], [124, 0.35], [124.6, 0.75], [125.2, 1.4],
  ],
  [[122.5, -4.6], [123.1, -4.5], [123, -5.4], [122.6, -5.6]],
  // Papua (bagian Indonesia)
  [
    [131, -0.8], [131.9, -0.7], [132.4, -0.35], [133.4, -0.75], [134.1, -0.85], [134.2, -1.6], [134.2, -2.4],
    [134.5, -2.8], [134.9, -3.3], [135.5, -3.35], [136.3, -2.6], [136.9, -2.2], [137.8, -1.5], [138.8, -1.75],
    [139.8, -2.35], [141, -2.6], [141, -9.1], [140.2, -8.4], [139.2, -8.1], [137.7, -8.3], [138.1, -7.4],
    [138.9, -7], [138.6, -6.4], [138, -5.5], [137, -4.9], [135.5, -4.45], [134.2, -3.9], [132.8, -4], [132, -2.9],
    [133.2, -2.5], [133.9, -2.4], [132.8, -2.2], [132, -2.1], [131.9, -1.5], [131.2, -1.2],
  ],
  // Bali, Lombok, Sumbawa, Flores, Sumba, Timor
  [[114.45, -8.1], [115.2, -8.05], [115.7, -8.4], [115.2, -8.85], [114.6, -8.4]],
  [[115.85, -8.75], [116.1, -8.35], [116.5, -8.25], [116.7, -8.5], [116.55, -8.9]],
  [[116.75, -8.5], [117.5, -8.4], [117.9, -8.15], [118.3, -8.35], [119, -8.35], [119.1, -8.7], [118.3, -8.85], [117.2, -9.05], [116.8, -8.95]],
  [[119.85, -8.45], [120.6, -8.25], [121.6, -8.5], [122.6, -8.35], [122.9, -8.2], [122.9, -8.5], [122, -8.85], [121, -8.95], [120, -8.8]],
  [[118.95, -9.55], [119.6, -9.35], [120.4, -9.7], [120.8, -10.05], [120.2, -10.25], [119.5, -9.8]],
  [[123.5, -10.3], [123.7, -9.8], [124.4, -9.25], [125.1, -8.9], [125, -9.5], [124.4, -10.15]],
  // Halmahera, Seram, Buru
  [[127.6, 1], [127.6, 1.8], [128, 2.15], [128, 1.4], [128.7, 1.5], [128.2, 0.8], [128.7, 0.4], [128.2, 0.3], [127.95, -0.4], [128.3, -0.85], [127.7, -0.2], [127.7, 0.6]],
  [[127.9, -3.2], [128.9, -2.85], [130, -2.95], [130.8, -3.6], [129.8, -3.35], [128.6, -3.4]],
  [[126, -3.3], [126.7, -3.05], [127.2, -3.35], [126.6, -3.85]],
  // Bangka, Belitung, Nias, Mentawai, Biak–Yapen, Aru, Tanimbar
  [[105.2, -1.9], [105.9, -1.55], [106.3, -2.3], [106.7, -2.95], [106.2, -2.85], [105.6, -2.15]],
  [[107.6, -2.65], [108.2, -2.7], [108.2, -3.1], [107.7, -3.2]],
  [[97.1, 1.4], [97.6, 1.1], [97.9, 0.6], [97.5, 0.8]],
  [[98.7, -1], [99.2, -1.5], [99, -1.75], [98.7, -1.4]],
  [[135.8, -0.8], [136.3, -1.1], [136, -1.25]],
  [[135.6, -1.7], [136.8, -1.75], [136.2, -1.95]],
  [[134.3, -5.7], [134.7, -6], [134.5, -6.7], [134.2, -6.3]],
  [[131.2, -7.5], [131.6, -7.3], [131.3, -7.95]],
];

const middle = (a: MapPoint, b: MapPoint): MapPoint => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const write = ({ x, y }: MapPoint) => `${x.toFixed(1)} ${y.toFixed(1)}`;

// Sudutnya dibulatkan lewat titik tengah tiap sisi, karena garis lurusnya terlihat patah saat diperbesar
export const ISLAND_PATHS = ISLANDS.map((outline) => {
  const points = outline.map(([longitude, latitude]) => project(longitude, latitude));
  const curves = points.map((point, i) => `Q${write(point)} ${write(middle(point, points[(i + 1) % points.length]))}`);
  return `M${write(middle(points[points.length - 1], points[0]))}${curves.join("")}Z`;
});

const LABEL_SPACE = { x: 60, y: 48 }; // ruang untuk nama kota di tiap sisi, dalam piksel

// Bagian peta yang memuat semua titik, dengan bentuk yang sama dengan wadahnya.
// minWidth menahan rute pendek supaya tidak terlalu diperbesar; left dan right batas gambar, kalau ada.
export function frameMap(
  points: MapPoint[],
  size: { width: number; height: number },
  { minWidth = 160, left = -Infinity, right = Infinity } = {},
): MapBox {
  const xs = points.map(({ x }) => x);
  const ys = points.map(({ y }) => y);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const scale = Math.min(
    Math.max(size.width - 2 * LABEL_SPACE.x, 40) / Math.max(maxX - minX, 1),
    Math.max(size.height - 2 * LABEL_SPACE.y, 40) / Math.max(maxY - minY, 1),
    size.width / minWidth,
  );
  const [width, height] = [size.width / scale, size.height / scale];
  const centered = (minX + maxX - width) / 2;
  return {
    x: width < right - left ? Math.min(Math.max(centered, left), right - width) : centered,
    y: (minY + maxY - height) / 2,
    width,
    height,
  };
}

// Garis melengkung ke kiri arah jalan, jadi pergi dan pulang berada di sisi yang berlawanan
export function arcBetween(from: MapPoint, to: MapPoint, bend: number): { path: string; middle: MapPoint } {
  const control = {
    x: (from.x + to.x) / 2 + (to.y - from.y) * bend,
    y: (from.y + to.y) / 2 - (to.x - from.x) * bend,
  };
  return {
    path: `M${from.x} ${from.y}Q${control.x} ${control.y} ${to.x} ${to.y}`,
    middle: { x: (from.x + 2 * control.x + to.x) / 4, y: (from.y + 2 * control.y + to.y) / 4 },
  };
}
