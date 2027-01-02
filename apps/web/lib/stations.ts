// Stasiun, bandara, dan terminal tiap kota beserta kota yang tersambung langsung per moda, untuk pilihan asal dan tujuan.
// Disalin dari packages/db/data karena API kota belum memuatnya; tests/web/stations.test.ts gagal kalau berbeda.
import type { Transport } from "@buywaee/contracts";

export type TravelMode = Transport["mode"];
export interface Station {
  name: string;
  code?: string; // kode IATA atau kode stasiun KAI
}

// Tanggal yang ada di katalog
export const CATALOG_DATES = { first: "2027-01-01", last: "2027-03-31" };

// Kota per pulau, untuk landing page yang bisa dibuka sebelum masuk
export const ISLANDS = [
  {
    name: "Jawa",
    cities: [
      { id: "jakarta", name: "Jakarta" },
      { id: "bandung", name: "Bandung" },
      { id: "semarang", name: "Semarang" },
      { id: "yogyakarta", name: "Yogyakarta" },
      { id: "surabaya", name: "Surabaya" },
      { id: "malang", name: "Malang" },
    ],
  },
  {
    name: "Sumatra",
    cities: [
      { id: "banda-aceh", name: "Banda Aceh" },
      { id: "medan", name: "Medan" },
      { id: "padang", name: "Padang" },
      { id: "palembang", name: "Palembang" },
      { id: "bandar-lampung", name: "Bandar Lampung" },
    ],
  },
  {
    name: "Bali & Nusa Tenggara",
    cities: [
      { id: "denpasar", name: "Denpasar" },
      { id: "lombok", name: "Lombok" },
      { id: "labuan-bajo", name: "Labuan Bajo" },
      { id: "kupang", name: "Kupang" },
    ],
  },
  {
    name: "Kalimantan",
    cities: [
      { id: "pontianak", name: "Pontianak" },
      { id: "balikpapan", name: "Balikpapan" },
    ],
  },
  { name: "Sulawesi", cities: [{ id: "makassar", name: "Makassar" }] },
  { name: "Papua", cities: [{ id: "jayapura", name: "Jayapura" }] },
];

export const STATIONS: Record<TravelMode, Record<string, Station[]>> = {
  TRAIN: {
    jakarta: [
      { name: "Stasiun Gambir", code: "GMR" },
      { name: "Stasiun Pasar Senen", code: "PSE" },
      { name: "Stasiun Kereta Cepat Halim" },
    ],
    bandung: [{ name: "Stasiun Bandung", code: "BD" }, { name: "Stasiun Kereta Cepat Tegalluar Summarecon" }],
    semarang: [{ name: "Stasiun Semarang Tawang", code: "SMT" }],
    yogyakarta: [
      { name: "Stasiun Yogyakarta", code: "YK" },
      { name: "Stasiun Lempuyangan", code: "LPN" },
    ],
    surabaya: [
      { name: "Stasiun Surabaya Gubeng", code: "SGU" },
      { name: "Stasiun Surabaya Pasarturi", code: "SBI" },
    ],
    malang: [{ name: "Stasiun Malang", code: "ML" }],
    palembang: [{ name: "Stasiun Kertapati", code: "KPT" }],
    "bandar-lampung": [{ name: "Stasiun Tanjungkarang", code: "TNK" }],
  },
  PLANE: {
    jakarta: [{ name: "Bandara Soekarno-Hatta", code: "CGK" }],
    bandung: [{ name: "Bandara Husein Sastranegara", code: "BDO" }],
    semarang: [{ name: "Bandara Ahmad Yani", code: "SRG" }],
    yogyakarta: [{ name: "Bandara Internasional Yogyakarta", code: "YIA" }],
    surabaya: [{ name: "Bandara Juanda", code: "SUB" }],
    malang: [{ name: "Bandara Abdul Rachman Saleh", code: "MLG" }],
    "banda-aceh": [{ name: "Bandara Sultan Iskandar Muda", code: "BTJ" }],
    medan: [{ name: "Bandara Kualanamu", code: "KNO" }],
    padang: [{ name: "Bandara Minangkabau", code: "PDG" }],
    palembang: [{ name: "Bandara Sultan Mahmud Badaruddin II", code: "PLM" }],
    "bandar-lampung": [{ name: "Bandara Radin Inten II", code: "TKG" }],
    denpasar: [{ name: "Bandara I Gusti Ngurah Rai", code: "DPS" }],
    lombok: [{ name: "Bandara Internasional Lombok", code: "LOP" }],
    "labuan-bajo": [{ name: "Bandara Komodo", code: "LBJ" }],
    pontianak: [{ name: "Bandara Supadio", code: "PNK" }],
    balikpapan: [{ name: "Bandara Sultan Aji Muhammad Sulaiman Sepinggan", code: "BPN" }],
    makassar: [{ name: "Bandara Sultan Hasanuddin", code: "UPG" }],
    jayapura: [{ name: "Bandara Sentani", code: "DJJ" }],
    kupang: [{ name: "Bandara El Tari", code: "KOE" }],
  },
  BUS: {
    jakarta: [{ name: "Terminal Pulo Gebang" }, { name: "Pool Cititrans Jakarta" }],
    bandung: [{ name: "Terminal Leuwipanjang" }, { name: "Pool Cititrans Bandung" }],
    semarang: [{ name: "Terminal Mangkang" }],
    yogyakarta: [{ name: "Terminal Giwangan" }],
    surabaya: [{ name: "Terminal Purabaya" }],
    malang: [{ name: "Terminal Arjosari" }],
    "banda-aceh": [{ name: "Terminal Batoh" }],
    medan: [{ name: "Terminal Amplas" }],
    padang: [{ name: "Terminal Anak Air" }],
    palembang: [{ name: "Terminal Alang-Alang Lebar" }],
    "bandar-lampung": [{ name: "Terminal Rajabasa" }],
    denpasar: [{ name: "Terminal Mengwi" }],
    lombok: [{ name: "Terminal Mandalika" }],
  },
};

// Semua rute dua arah, jadi tiap pasangan cukup ditulis sekali
const ROUTES: Record<TravelMode, Record<string, string>> = {
  TRAIN: {
    jakarta: "bandung semarang yogyakarta surabaya malang",
    bandung: "semarang yogyakarta surabaya malang",
    yogyakarta: "semarang surabaya malang",
    surabaya: "semarang malang",
    palembang: "bandar-lampung",
  },
  PLANE: {
    jakarta:
      "semarang yogyakarta surabaya malang banda-aceh medan padang palembang bandar-lampung denpasar lombok labuan-bajo pontianak balikpapan makassar jayapura",
    surabaya: "bandung semarang medan palembang denpasar lombok labuan-bajo pontianak balikpapan makassar",
    denpasar: "bandung semarang yogyakarta medan lombok labuan-bajo pontianak balikpapan makassar",
    makassar: "bandung semarang yogyakarta lombok labuan-bajo pontianak balikpapan jayapura",
    medan: "bandung yogyakarta banda-aceh padang palembang pontianak",
    balikpapan: "bandung semarang yogyakarta lombok pontianak",
    palembang: "yogyakarta",
    lombok: "labuan-bajo",
    kupang: "jakarta surabaya denpasar makassar labuan-bajo",
  },
  BUS: {
    jakarta: "bandung semarang yogyakarta surabaya malang medan padang palembang bandar-lampung",
    yogyakarta: "bandung semarang surabaya",
    surabaya: "semarang malang denpasar",
    denpasar: "malang lombok",
    medan: "banda-aceh padang palembang bandar-lampung",
    palembang: "padang bandar-lampung",
  },
};

const CITY_NAMES = new Map(ISLANDS.flatMap(({ cities }) => cities.map(({ id, name }) => [id, name])));
export const cityName = (id: string): string => CITY_NAMES.get(id) ?? id;
export const isCity = (id: string | null): id is string => id !== null && CITY_NAMES.has(id);

export const citiesWith = (mode: TravelMode): string[] => Object.keys(STATIONS[mode]);

export const reachableFrom = (mode: TravelMode, from: string): string[] =>
  Object.entries(ROUTES[mode]).flatMap(([city, list]) => {
    const others = list.split(" ");
    return city === from ? others : others.includes(from) ? [city] : [];
  });

export const modesBetween = (from: string, to: string): TravelMode[] =>
  (["TRAIN", "PLANE", "BUS"] as const).filter((mode) => reachableFrom(mode, from).includes(to));

export const stationCode = (name: string): string | null =>
  Object.values(STATIONS)
    .flatMap((cities) => Object.values(cities).flat())
    .find((station) => station.name === name)?.code ?? null;
