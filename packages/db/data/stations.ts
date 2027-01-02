// Stasiun, bandara, dan terminal beserta koordinatnya. Nama dan koordinat bandara dari Wikipedia (daftar sumber di Docs/ERD.md).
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

const rail = (id: string, cityId: string, name: string, code: string | null, latitude: number, longitude: number): Station => ({
  id, cityId, name, type: "TRAIN", code, latitude, longitude,
});
const bus = (id: string, cityId: string, name: string, latitude: number, longitude: number): Station => ({
  id, cityId, name, type: "BUS", code: null, latitude, longitude,
});
const airport = (id: string, cityId: string, name: string, code: string, latitude: number, longitude: number): Station => ({
  id, cityId, name, type: "PLANE", code, latitude, longitude,
});

// Rute demo memakai stasiun pertama tiap kota dan moda, jadi yang baru ditambah di bawahnya.
export const stations: Station[] = [
  rail("sta-pasar-senen", "jakarta", "Stasiun Pasar Senen", "PSE", -6.17444, 106.84444),
  rail("sta-gambir", "jakarta", "Stasiun Gambir", "GMR", -6.17672, 106.83051),
  rail("sta-halim", "jakarta", "Stasiun Kereta Cepat Halim", null, -6.24647, 106.88524),
  airport("sta-soekarno-hatta", "jakarta", "Bandara Soekarno-Hatta", "CGK", -6.12556, 106.65583),
  bus("sta-pulo-gebang", "jakarta", "Terminal Pulo Gebang", -6.21173, 106.95124),
  bus("sta-pool-jakarta", "jakarta", "Pool Cititrans Jakarta", -6.2227, 106.8093),

  rail("sta-bandung", "bandung", "Stasiun Bandung", "BD", -6.91417, 107.6025),
  rail("sta-tegalluar", "bandung", "Stasiun Kereta Cepat Tegalluar Summarecon", null, -6.96423, 107.71252),
  airport("sta-husein", "bandung", "Bandara Husein Sastranegara", "BDO", -6.90056, 107.57639),
  bus("sta-leuwipanjang", "bandung", "Terminal Leuwipanjang", -6.94544, 107.59401),
  bus("sta-pool-bandung", "bandung", "Pool Cititrans Bandung", -6.8911, 107.6172),

  rail("sta-lempuyangan", "yogyakarta", "Stasiun Lempuyangan", "LPN", -7.7902, 110.37544),
  rail("sta-tugu", "yogyakarta", "Stasiun Yogyakarta", "YK", -7.78925, 110.36347),
  airport("sta-yia", "yogyakarta", "Bandara Internasional Yogyakarta", "YIA", -7.90746, 110.05448),
  bus("sta-giwangan", "yogyakarta", "Terminal Giwangan", -7.83494, 110.39234),

  rail("sta-tawang", "semarang", "Stasiun Semarang Tawang", "SMT", -6.96444, 110.42778),
  airport("sta-ahmad-yani", "semarang", "Bandara Ahmad Yani", "SRG", -6.97139, 110.37417),
  bus("sta-mangkang", "semarang", "Terminal Mangkang", -6.96856, 110.28972),

  rail("sta-gubeng", "surabaya", "Stasiun Surabaya Gubeng", "SGU", -7.26528, 112.75222),
  rail("sta-pasarturi", "surabaya", "Stasiun Surabaya Pasarturi", "SBI", -7.24806, 112.73111),
  airport("sta-juanda", "surabaya", "Bandara Juanda", "SUB", -7.37972, 112.78694),
  bus("sta-purabaya", "surabaya", "Terminal Purabaya", -7.3508, 112.7247),

  rail("sta-malang", "malang", "Stasiun Malang", "ML", -7.9778, 112.63728),
  airport("sta-abdul-rachman-saleh", "malang", "Bandara Abdul Rachman Saleh", "MLG", -7.92833, 112.71333),
  bus("sta-arjosari", "malang", "Terminal Arjosari", -7.9286, 112.6515),

  airport("sta-sultan-iskandar-muda", "banda-aceh", "Bandara Sultan Iskandar Muda", "BTJ", 5.52333, 95.42028),
  bus("sta-batoh", "banda-aceh", "Terminal Batoh", 5.5298, 95.3288),

  airport("sta-kualanamu", "medan", "Bandara Kualanamu", "KNO", 3.64222, 98.88528),
  bus("sta-amplas", "medan", "Terminal Amplas", 3.5391, 98.7182),

  airport("sta-minangkabau", "padang", "Bandara Minangkabau", "PDG", -0.78667, 100.28056),
  bus("sta-anak-air", "padang", "Terminal Anak Air", -0.82561, 100.3304),

  rail("sta-kertapati", "palembang", "Stasiun Kertapati", "KPT", -3.01653, 104.7516),
  airport("sta-smb-ii", "palembang", "Bandara Sultan Mahmud Badaruddin II", "PLM", -2.90028, 104.7),
  bus("sta-alang-alang-lebar", "palembang", "Terminal Alang-Alang Lebar", -2.9171, 104.6818),

  rail("sta-tanjungkarang", "bandar-lampung", "Stasiun Tanjungkarang", "TNK", -5.40886, 105.25996),
  airport("sta-radin-inten", "bandar-lampung", "Bandara Radin Inten II", "TKG", -5.2425, 105.17889),
  bus("sta-rajabasa", "bandar-lampung", "Terminal Rajabasa", -5.36713, 105.23772),

  airport("sta-ngurah-rai", "denpasar", "Bandara I Gusti Ngurah Rai", "DPS", -8.74806, 115.1675),
  bus("sta-mengwi", "denpasar", "Terminal Mengwi", -8.55935, 115.16824),

  airport("sta-lombok", "lombok", "Bandara Internasional Lombok", "LOP", -8.75806, 116.27639),
  bus("sta-mandalika", "lombok", "Terminal Mandalika", -8.59529, 116.15633),

  airport("sta-komodo", "labuan-bajo", "Bandara Komodo", "LBJ", -8.48667, 119.88917),
  airport("sta-supadio", "pontianak", "Bandara Supadio", "PNK", -0.15056, 109.40389),
  airport("sta-sepinggan", "balikpapan", "Bandara Sultan Aji Muhammad Sulaiman Sepinggan", "BPN", -1.26833, 116.89444),
  airport("sta-hasanuddin", "makassar", "Bandara Sultan Hasanuddin", "UPG", -5.06167, 119.55417),
  airport("sta-sentani", "jayapura", "Bandara Sentani", "DJJ", -2.57694, 140.51611),
  airport("sta-el-tari", "kupang", "Bandara El Tari", "KOE", -10.17139, 123.67111),
];
