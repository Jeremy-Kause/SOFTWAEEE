// Stasiun, bandara, dan terminal. Nama dan koordinat bandara dari Wikipedia (daftar sumber di Docs/ERD.md).
type Mode = "TRAIN" | "BUS" | "PLANE";
export type Station = {
  id: string;
  cityId: string;
  name: string;
  type: Mode;
  code: string | null; // kode IATA atau kode stasiun KAI
  latitude: number | null;
  longitude: number | null;
};

const rail = (id: string, cityId: string, name: string, code: string | null = null): Station => ({
  id, cityId, name, type: "TRAIN", code, latitude: null, longitude: null,
});
const bus = (id: string, cityId: string, name: string): Station => ({
  id, cityId, name, type: "BUS", code: null, latitude: null, longitude: null,
});
const airport = (id: string, cityId: string, name: string, code: string, latitude: number, longitude: number): Station => ({
  id, cityId, name, type: "PLANE", code, latitude, longitude,
});

// Rute demo memakai stasiun pertama tiap kota dan moda, jadi yang baru ditambah di bawahnya.
export const stations: Station[] = [
  rail("sta-pasar-senen", "jakarta", "Stasiun Pasar Senen", "PSE"),
  rail("sta-gambir", "jakarta", "Stasiun Gambir", "GMR"),
  rail("sta-halim", "jakarta", "Stasiun Kereta Cepat Halim"),
  airport("sta-soekarno-hatta", "jakarta", "Bandara Soekarno-Hatta", "CGK", -6.12556, 106.65583),
  bus("sta-pulo-gebang", "jakarta", "Terminal Pulo Gebang"),
  bus("sta-pool-jakarta", "jakarta", "Pool Cititrans Jakarta"),

  rail("sta-bandung", "bandung", "Stasiun Bandung", "BD"),
  rail("sta-tegalluar", "bandung", "Stasiun Kereta Cepat Tegalluar Summarecon"),
  airport("sta-husein", "bandung", "Bandara Husein Sastranegara", "BDO", -6.90056, 107.57639),
  bus("sta-leuwipanjang", "bandung", "Terminal Leuwipanjang"),
  bus("sta-pool-bandung", "bandung", "Pool Cititrans Bandung"),

  rail("sta-lempuyangan", "yogyakarta", "Stasiun Lempuyangan", "LPN"),
  rail("sta-tugu", "yogyakarta", "Stasiun Yogyakarta", "YK"),
  airport("sta-yia", "yogyakarta", "Bandara Internasional Yogyakarta", "YIA", -7.90746, 110.05448),
  bus("sta-giwangan", "yogyakarta", "Terminal Giwangan"),

  rail("sta-tawang", "semarang", "Stasiun Semarang Tawang", "SMT"),
  airport("sta-ahmad-yani", "semarang", "Bandara Ahmad Yani", "SRG", -6.97139, 110.37417),
  bus("sta-mangkang", "semarang", "Terminal Mangkang"),

  rail("sta-gubeng", "surabaya", "Stasiun Surabaya Gubeng", "SGU"),
  rail("sta-pasarturi", "surabaya", "Stasiun Surabaya Pasarturi", "SBI"),
  airport("sta-juanda", "surabaya", "Bandara Juanda", "SUB", -7.37972, 112.78694),
  bus("sta-purabaya", "surabaya", "Terminal Purabaya"),

  rail("sta-malang", "malang", "Stasiun Malang", "ML"),
  airport("sta-abdul-rachman-saleh", "malang", "Bandara Abdul Rachman Saleh", "MLG", -7.92833, 112.71333),
  bus("sta-arjosari", "malang", "Terminal Arjosari"),

  airport("sta-sultan-iskandar-muda", "banda-aceh", "Bandara Sultan Iskandar Muda", "BTJ", 5.52333, 95.42028),
  bus("sta-batoh", "banda-aceh", "Terminal Batoh"),

  airport("sta-kualanamu", "medan", "Bandara Kualanamu", "KNO", 3.64222, 98.88528),
  bus("sta-amplas", "medan", "Terminal Amplas"),

  airport("sta-minangkabau", "padang", "Bandara Minangkabau", "PDG", -0.78667, 100.28056),
  bus("sta-anak-air", "padang", "Terminal Anak Air"),

  rail("sta-kertapati", "palembang", "Stasiun Kertapati", "KPT"),
  airport("sta-smb-ii", "palembang", "Bandara Sultan Mahmud Badaruddin II", "PLM", -2.90028, 104.7),
  bus("sta-alang-alang-lebar", "palembang", "Terminal Alang-Alang Lebar"),

  rail("sta-tanjungkarang", "bandar-lampung", "Stasiun Tanjungkarang", "TNK"),
  airport("sta-radin-inten", "bandar-lampung", "Bandara Radin Inten II", "TKG", -5.2425, 105.17889),
  bus("sta-rajabasa", "bandar-lampung", "Terminal Rajabasa"),

  airport("sta-ngurah-rai", "denpasar", "Bandara I Gusti Ngurah Rai", "DPS", -8.74806, 115.1675),
  bus("sta-mengwi", "denpasar", "Terminal Mengwi"),

  airport("sta-lombok", "lombok", "Bandara Internasional Lombok", "LOP", -8.75806, 116.27639),
  bus("sta-mandalika", "lombok", "Terminal Mandalika"),

  airport("sta-komodo", "labuan-bajo", "Bandara Komodo", "LBJ", -8.48667, 119.88917),
  airport("sta-supadio", "pontianak", "Bandara Supadio", "PNK", -0.15056, 109.40389),
  airport("sta-sepinggan", "balikpapan", "Bandara Sultan Aji Muhammad Sulaiman Sepinggan", "BPN", -1.26833, 116.89444),
  airport("sta-hasanuddin", "makassar", "Bandara Sultan Hasanuddin", "UPG", -5.06167, 119.55417),
  airport("sta-sentani", "jayapura", "Bandara Sentani", "DJJ", -2.57694, 140.51611),
];
