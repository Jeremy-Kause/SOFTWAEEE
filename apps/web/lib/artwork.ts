// Foto, ilustrasi jenis tempat, dan letak kota di peta Jawa.
import type { StaticImageData } from "next/image";
import waterfall from "@/assets/20190831_050926_041028_880669878.jpeg";
import lake from "@/assets/bali-guide.jpg.webp";
import bromo from "@/assets/gunung.webp";
import bay from "@/assets/Indonesia.webp";
import lagoon from "@/assets/Keindahan-Alam-Indonesia-yang-Mendunia-1024x576.webp";
import islands from "@/assets/Raja-Ampat.webp";

// position: bagian foto yang harus tetap terlihat saat dipotong
export interface Photo {
  src: StaticImageData;
  position: string;
}

export const PHOTOS = {
  bay: { src: bay, position: "50% 30%" },
  islands: { src: islands, position: "50% 62%" },
  bromo: { src: bromo, position: "50% 38%" },
  lagoon: { src: lagoon, position: "50% 45%" },
  lake: { src: lake, position: "50% 42%" },
  waterfall: { src: waterfall, position: "50% 30%" },
} satisfies Record<string, Photo>;

const place = (name: string) => `/images/places/${name}.svg`;

export const VEHICLE_ART = { TRAIN: place("kereta"), PLANE: place("pesawat"), BUS: place("bus") };

// Tempat yang fotonya ada. Selain itu memakai ilustrasi, supaya foto tempat lain tidak menyesatkan.
export const ATTRACTION_PHOTOS: Record<string, Photo> = {
  "atr-bromo": PHOTOS.bromo,
  "atr-komodo": PHOTOS.bay,
};

const ATTRACTION_ART: Record<string, string> = {
  "gerbang-air": "taman-sari",
  pendopo: "keraton-yogyakarta tmii",
  candi: "prambanan",
  stupa: "borobudur",
  "kubah-sains": "taman-pintar",
  tugu: "monas tugu-pahlawan monpera tugu-khatulistiwa macarthur taman-nostalgia",
  wahana: "dufan trans-studio",
  jerapah: "ragunan kebun-binatang-surabaya medan-zoo",
  kawah: "tangkuban-perahu bromo",
  angklung: "saung-udjo",
  "museum-alam": "museum-geologi",
  "gedung-tua": "lawang-sewu tjong-a-fie",
  kelenteng: "sam-poo-kong pulau-kemaro",
  "kubah-tua": "kota-lama",
  "taman-bunga": "celosia kebun-raya-balikpapan",
  "istana-air": "suroboyo-night",
  gajah: "jatim-park-2 way-kambas",
  mobil: "museum-angkut",
  "kampung-warna": "jodipan",
  "rumah-adat": "museum-aceh balaputra-dewa desa-sade rumah-radakng",
  "rumah-panggung": "cut-nyak-dhien",
  "rumah-gadang": "adityawarman",
  "istana-minang": "pagaruyung",
  pantai: "pantai-lampuuk air-manis pantai-mutun tanjung-aan base-g pantai-lasiana",
  istana: "istana-maimun keraton-kadriyah",
  lembah: "ngarai-sianok rammang-rammang",
  bukit: "puncak-mas bukit-merese komodo",
  pura: "tanah-lot",
  "pura-tebing": "uluwatu",
  "pura-pancuran": "tirta-empul",
  hutan: "monkey-forest bukit-bangkirai",
  beruang: "beruang-madu",
  seluncuran: "waterbom",
  pulau: "gili-trawangan pulau-kanawa samalona pantai-hamadi pulau-semau",
  gua: "batu-cermin",
  "gua-laut": "gua-rangko gua-kristal",
  buaya: "teritip",
  benteng: "fort-rotterdam",
  "air-terjun": "bantimurung air-terjun-oenesu",
  danau: "danau-sentani",
};
const ART_BY_ATTRACTION = new Map(
  Object.entries(ATTRACTION_ART).flatMap(([art, slugs]) => slugs.split(" ").map((slug) => [`atr-${slug}`, place(art)])),
);

export const attractionArt = (attractionId: string): string => ART_BY_ATTRACTION.get(attractionId) ?? place("museum");

// Hanya dari namanya, karena pesanan di rencana tidak membawa data hotelnya
export function hotelArt(hotel: string): string {
  if (/resort|resor/i.test(hotel)) return place("resor");
  if (/lereng|lembang|dago|batu|bukit/i.test(hotel)) return place("hotel-gunung");
  if (/teluk|kenjeran|pantai|lampung/i.test(hotel)) return place("hotel-laut");
  const seed = [...hotel].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
  return place(`hotel-${(seed % 6) + 1}`);
}

// Peta Jawa (Esri, 1000 x 402 satuan) beserta letak kotanya
export const JAVA_MAP = { src: "/images/java-basemap-light.png", width: 1000, height: 402 };
export const JAVA_HUBS: Record<string, { x: number; y: number }> = {
  jakarta: { x: 155.9, y: 109.8 },
  bandung: { x: 239.3, y: 186.8 },
  semarang: { x: 541.1, y: 192.1 },
  yogyakarta: { x: 535.6, y: 282.3 },
  surabaya: { x: 792.3, y: 223.7 },
  malang: { x: 779.4, y: 300.9 },
};
