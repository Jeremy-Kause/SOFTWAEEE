// Koordinat bandara, stasiun kereta, terminal bus, hotel, dan tempat wisata katalog untuk marker peta interaktif.
// Semua tuple memakai urutan [longitude, latitude] (GeoJSON/MapLibre), kebalikan dari packages/db/data/.
import type { City, PlanItem } from "@buywaee/contracts";
import { STATIONS, type TravelMode } from "@/lib/stations";

export type LngLat = [longitude: number, latitude: number];
export type HubKindLabel = "Bandara" | "Stasiun" | "Terminal";

export interface HubInfo {
  name: string;
  code: string | null;
  kindLabel: HubKindLabel;
  coord: LngLat;
}

const HUB_KIND_LABEL: Record<TravelMode, HubKindLabel> = {
  PLANE: "Bandara",
  TRAIN: "Stasiun",
  BUS: "Terminal",
};

// Koordinat [longitude, latitude] bandara tiap kota, diselaraskan dengan packages/db/data/stations.ts
export const AIRPORT_COORDS: Record<string, LngLat> = {
  jakarta: [106.65583, -6.12556],
  bandung: [107.57639, -6.90056],
  yogyakarta: [110.05448, -7.90746],
  semarang: [110.37417, -6.97139],
  surabaya: [112.78694, -7.37972],
  malang: [112.71333, -7.92833],
  "banda-aceh": [95.42028, 5.52333],
  medan: [98.88528, 3.64222],
  padang: [100.28056, -0.78667],
  palembang: [104.7, -2.90028],
  "bandar-lampung": [105.17889, -5.2425],
  denpasar: [115.1675, -8.74806],
  lombok: [116.27639, -8.75806],
  "labuan-bajo": [119.88917, -8.48667],
  kupang: [123.67111, -10.17139],
  pontianak: [109.40389, -0.15056],
  balikpapan: [116.89444, -1.26833],
  makassar: [119.55417, -5.06167],
  jayapura: [140.51611, -2.57694],
};

// Koordinat [longitude, latitude] stasiun kereta utama tiap kota (selaras STATIONS.TRAIN[city][0] dan packages/db/data/stations.ts)
export const TRAIN_STATION_COORDS: Record<string, LngLat> = {
  jakarta: [106.83051, -6.17672], // Stasiun Gambir
  bandung: [107.6025, -6.91417], // Stasiun Bandung
  semarang: [110.42778, -6.96444], // Stasiun Semarang Tawang
  yogyakarta: [110.36347, -7.78925], // Stasiun Yogyakarta
  surabaya: [112.75222, -7.26528], // Stasiun Surabaya Gubeng
  malang: [112.63728, -7.9778], // Stasiun Malang
  palembang: [104.7516, -3.01653], // Stasiun Kertapati
  "bandar-lampung": [105.25996, -5.40886], // Stasiun Tanjungkarang
};

// Koordinat [longitude, latitude] terminal bus utama tiap kota (selaras STATIONS.BUS[city][0] dan packages/db/data/stations.ts)
export const BUS_TERMINAL_COORDS: Record<string, LngLat> = {
  jakarta: [106.95124, -6.21173], // Terminal Pulo Gebang
  bandung: [107.59401, -6.94544], // Terminal Leuwipanjang
  semarang: [110.28972, -6.96856], // Terminal Mangkang
  yogyakarta: [110.39234, -7.83494], // Terminal Giwangan
  surabaya: [112.7247, -7.3508], // Terminal Purabaya
  malang: [112.6515, -7.9286], // Terminal Arjosari
  "banda-aceh": [95.3288, 5.5298], // Terminal Batoh
  medan: [98.7182, 3.5391], // Terminal Amplas
  padang: [100.3304, -0.82561], // Terminal Anak Air
  palembang: [104.6818, -2.9171], // Terminal Alang-Alang Lebar
  "bandar-lampung": [105.23772, -5.36713], // Terminal Rajabasa
  denpasar: [115.16824, -8.55935], // Terminal Mengwi
  lombok: [116.15633, -8.59529], // Terminal Mandalika
};

// Koordinat [longitude, latitude] seluruh hotel katalog (slug -> [lng, lat]), selaras packages/db/data/hotels.ts
export const HOTEL_COORDS: Record<string, LngLat> = {
  // Yogyakarta
  griya: [110.3658, -7.7932],
  "pendopo-sosrowijayan": [110.36392, -7.79165],
  "omah-prawirotaman": [110.3653, -7.8153],
  "wisma-kaliurang": [110.4233, -7.5956],
  tentrem: [110.36835, -7.7758],
  "grand-inna-malioboro": [110.3669, -7.7902],
  // Jakarta
  "grha-thamrin": [106.8235, -6.1882],
  "pondok-cikini": [106.83955, -6.19135],
  "wisma-ancol": [106.8303, -6.1276],
  "inap-senen": [106.8425, -6.1785],
  "indonesia-kempinski": [106.82217, -6.19524],
  "santika-slipi": [106.80252, -6.19847],
  // Bandung
  "griya-braga": [107.6093, -6.9175],
  "dago-asri": [107.6138, -6.8855],
  "lembang-hijau": [107.6175, -6.81167],
  "inap-pasirkaliki": [107.59768, -6.90809],
  "savoy-homann": [107.60997, -6.92149],
  "padma-bandung": [107.60903, -6.86463],
  // Semarang
  "kota-lama-inn": [110.4293, -6.9684],
  "simpang-lima": [110.4225, -6.99],
  "candi-asri": [110.43139, -7.00806],
  "wisma-tawang": [110.4265, -6.966],
  gumaya: [110.42037, -6.9775],
  "dafam-semarang": [110.41214, -6.97827],
  // Surabaya
  "griya-tunjungan": [112.7382, -7.2588],
  "inap-gubeng": [112.7501, -7.2672],
  "darmo-asri": [112.7393, -7.2879],
  "wisma-kenjeran": [112.7741, -7.2468],
  majapahit: [112.7372, -7.2558],
  "santika-gubeng": [112.74839, -7.27217],
  // Malang
  "ijen-asri": [112.6233, -7.9733],
  "griya-kayutangan": [112.6316, -7.9782],
  "batu-sejuk": [112.5268, -7.8712],
  "inap-klojen": [112.6352, -7.9752],
  "tugu-malang": [112.63316, -7.97721],
  pelangi: [112.631, -7.98375],
  // Sumatra
  "hermes-palace": [95.3442, 5.5562],
  "the-pade": [95.3182, 5.5145],
  "paviliun-seulawah": [95.31444, 5.55139],
  "grand-inna-medan": [98.67645, 3.59143],
  "santika-dyandra": [98.6727, 3.58879],
  "antares-medan": [98.6879, 3.5752],
  "mercure-padang": [100.35274, -0.9359],
  "ibis-padang": [100.36308, -0.92974],
  "bintang-padang": [100.3608, -0.9589],
  "novotel-palembang": [104.76448, -2.94941],
  "aryaduta-palembang": [104.7457, -2.979],
  "zuri-express-palembang": [104.77002, -2.96991],
  "novotel-lampung": [105.28888, -5.44019],
  "horison-lampung": [105.25576, -5.41293],
  "bukit-randu": [105.26224, -5.41327],
  // Bali & Nusa Tenggara
  "ramayana-kuta": [115.1715, -8.7242],
  "hyatt-regency-bali": [115.2635, -8.7093],
  "bucu-view": [115.2621, -8.5065],
  "aston-denpasar": [115.2062, -8.6397],
  "holiday-resort-lombok": [116.0383, -8.4748],
  "puri-saron": [116.0394, -8.4913],
  "jivana-resort": [116.2789, -8.8878],
  "jayakarta-komodo": [119.8696, -8.5258],
  laprima: [119.874, -8.524],
  "komodo-indah": [119.883, -8.494],
  // Kalimantan, Sulawesi, Papua
  "mercure-pontianak": [109.34854, -0.05501],
  "ibis-pontianak": [109.347, -0.0525],
  "hotel-kini": [109.33911, -0.02574],
  "novotel-balikpapan": [116.8347, -1.2753],
  "gran-senyiur": [116.8331, -1.2745],
  "maxone-balikpapan": [116.8602, -1.2627],
  "aston-makassar": [119.41085, -5.14145],
  "ibis-makassar": [119.41035, -5.14505],
  "favor-makassar": [119.41449, -5.14593],
  "swissbel-papua": [140.71373, -2.54128],
  "aston-jayapura": [140.7054, -2.5399],
  "hom-abepura": [140.669, -2.5916],
  // Kupang
  "aston-kupang": [123.6164, -10.1457],
  "sotis-kupang": [123.602, -10.1518],
  "harper-kupang": [123.611, -10.1692],
  "neo-eltari-kupang": [123.654, -10.1557],
  "amaris-kupang": [123.628, -10.158],
};

// Koordinat [longitude, latitude] seluruh tempat wisata katalog, selaras packages/db/data/attractions.ts
export const ATTRACTION_COORDS: Record<string, LngLat> = {
  // Yogyakarta
  "atr-taman-sari": [110.3592, -7.8101],
  "atr-keraton-yogyakarta": [110.3642, -7.8053],
  "atr-prambanan": [110.4915, -7.752],
  "atr-taman-pintar": [110.3676, -7.8007],
  "atr-borobudur": [110.2038, -7.6079],
  // Jakarta
  "atr-monas": [106.8272, -6.1754],
  "atr-dufan": [106.8335, -6.1256],
  "atr-tmii": [106.8952, -6.3025],
  "atr-ragunan": [106.8203, -6.3125],
  // Bandung
  "atr-tangkuban-perahu": [107.6098, -6.7596],
  "atr-trans-studio": [107.6365, -6.9261],
  "atr-saung-udjo": [107.6549, -6.898],
  "atr-museum-geologi": [107.6215, -6.9007],
  // Semarang
  "atr-lawang-sewu": [110.4105, -6.984],
  "atr-sam-poo-kong": [110.398, -6.9963],
  "atr-kota-lama": [110.4275, -6.9682],
  "atr-celosia": [110.3461, -7.2253],
  // Surabaya
  "atr-tugu-pahlawan": [112.7378, -7.2458],
  "atr-kebun-binatang-surabaya": [112.737, -7.2962],
  "atr-suroboyo-night": [112.8027, -7.2532],
  "atr-house-of-sampoerna": [112.734, -7.2309],
  // Malang
  "atr-jatim-park-2": [112.5295, -7.8891],
  "atr-museum-angkut": [112.5197, -7.8789],
  "atr-bromo": [112.953, -7.9425],
  "atr-jodipan": [112.6377, -7.9831],
  // Banda Aceh
  "atr-museum-tsunami": [95.3125, 5.5477],
  "atr-museum-aceh": [95.3206, 5.5486],
  "atr-cut-nyak-dhien": [95.2619, 5.5178],
  "atr-pantai-lampuuk": [95.2275, 5.4906],
  // Medan
  "atr-istana-maimun": [98.6838, 3.5752],
  "atr-tjong-a-fie": [98.6805, 3.5856],
  "atr-rahmat-gallery": [98.67, 3.58],
  "atr-medan-zoo": [98.6447, 3.4823],
  // Padang
  "atr-adityawarman": [100.3558, -0.9553],
  "atr-air-manis": [100.3604, -0.9911],
  "atr-ngarai-sianok": [100.3642, -0.3079],
  "atr-pagaruyung": [100.6214, -0.4714],
  // Palembang
  "atr-museum-smb-ii": [104.7611, -2.9903],
  "atr-monpera": [104.7603, -2.9892],
  "atr-pulau-kemaro": [104.8153, -2.9794],
  "atr-balaputra-dewa": [104.7304, -2.9508],
  // Bandar Lampung
  "atr-puncak-mas": [105.2286, -5.4202],
  "atr-museum-lampung": [105.2409, -5.3722],
  "atr-pantai-mutun": [105.2643, -5.5173],
  "atr-way-kambas": [105.7833, -4.9167],
  // Bali (Denpasar)
  "atr-tanah-lot": [115.0868, -8.6212],
  "atr-uluwatu": [115.0849, -8.8291],
  "atr-tirta-empul": [115.3152, -8.4157],
  "atr-monkey-forest": [115.2586, -8.5194],
  "atr-waterbom": [115.1695, -8.7284],
  // Lombok
  "atr-gili-trawangan": [116.0383, -8.3504],
  "atr-bukit-merese": [116.3187, -8.9133],
  "atr-tanjung-aan": [116.314, -8.911],
  "atr-desa-sade": [116.2921, -8.8396],
  // Labuan Bajo
  "atr-komodo": [119.4833, -8.55],
  "atr-batu-cermin": [119.898, -8.4837],
  "atr-gua-rangko": [119.9692, -8.4167],
  "atr-pulau-kanawa": [119.7587, -8.4948],
  // Kalimantan
  "atr-tugu-khatulistiwa": [109.3221, 0.0001],
  "atr-keraton-kadriyah": [109.3547, -0.0258],
  "atr-rumah-radakng": [109.3189, -0.0472],
  "atr-museum-kalbar": [109.3431, -0.0484],
  "atr-bukit-bangkirai": [116.864, -1.025],
  "atr-kebun-raya-balikpapan": [116.8548, -1.1471],
  "atr-beruang-madu": [116.904, -1.109],
  "atr-teritip": [116.9677, -1.1586],
  // Sulawesi
  "atr-fort-rotterdam": [119.4053, -5.134],
  "atr-samalona": [119.3434, -5.1252],
  "atr-rammang-rammang": [119.6021, -4.922],
  "atr-bantimurung": [119.6538, -5.014],
  // Papua
  "atr-danau-sentani": [140.56, -2.61],
  "atr-base-g": [140.7395, -2.5176],
  "atr-macarthur": [140.5328, -2.5597],
  "atr-pantai-hamadi": [140.7103, -2.5824],
  // Kupang
  "atr-pantai-lasiana": [123.6691, -10.132],
  "atr-gua-kristal": [123.5106, -10.2246],
  "atr-air-terjun-oenesu": [123.5682, -10.2624],
  "atr-museum-ntt": [123.6195, -10.1586],
  "atr-pulau-semau": [123.309, -10.285],
  "atr-taman-nostalgia": [123.6158, -10.1586],
};

export function hotelCoord(refId: string): LngLat | undefined {
  const slug = refId.replace(/^room-/, "").replace(/-(standard|family|deluxe)$/, "");
  return HOTEL_COORDS[slug];
}

export function legEndpointCoord(city: Pick<City, "id" | "longitude" | "latitude">, mode: TravelMode): LngLat {
  if (mode === "PLANE") return AIRPORT_COORDS[city.id] ?? [city.longitude, city.latitude];
  if (mode === "TRAIN") return TRAIN_STATION_COORDS[city.id] ?? [city.longitude, city.latitude];
  return BUS_TERMINAL_COORDS[city.id] ?? [city.longitude, city.latitude];
}

export function resolveHubInfo(
  city: Pick<City, "id" | "name" | "longitude" | "latitude">,
  mode: TravelMode,
): HubInfo {
  const station = STATIONS[mode][city.id]?.[0];
  const kindLabel = HUB_KIND_LABEL[mode];
  return {
    name: station?.name ?? `${kindLabel} ${city.name}`,
    code: station?.code ?? null,
    kindLabel,
    coord: legEndpointCoord(city, mode),
  };
}

export function resolveItemCoord(
  item: Pick<PlanItem, "type" | "refId" | "mode">,
  city: Pick<City, "id" | "longitude" | "latitude">,
): LngLat {
  if (item.type === "ATTRACTION") return ATTRACTION_COORDS[item.refId] ?? [city.longitude, city.latitude];
  if (item.type === "HOTEL") return hotelCoord(item.refId) ?? [city.longitude, city.latitude];
  if (item.type === "TRANSPORT") return legEndpointCoord(city, item.mode ?? "TRAIN");
  return [city.longitude, city.latitude];
}
