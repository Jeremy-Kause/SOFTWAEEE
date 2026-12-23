// Data induk katalog sintetis. Harga, operator, dan hotel fiktif; nama stasiun, bandara,
// terminal, dan tempat wisata adalah nama publik (bisa dicek di Wikipedia bahasa Indonesia).

export const FIRST_DATE = "2027-01-01";
export const DAYS = 90; // sampai 31 Maret 2027

export const cities = [
  { id: "jakarta", name: "Jakarta" },
  { id: "bandung", name: "Bandung" },
  { id: "yogyakarta", name: "Yogyakarta" },
  { id: "semarang", name: "Semarang" },
  { id: "surabaya", name: "Surabaya" },
  { id: "malang", name: "Malang" },
];

export const stations = [
  { id: "sta-pasar-senen", cityId: "jakarta", name: "Stasiun Pasar Senen", type: "TRAIN" },
  { id: "sta-soekarno-hatta", cityId: "jakarta", name: "Bandara Soekarno-Hatta", type: "PLANE" },
  { id: "sta-pulo-gebang", cityId: "jakarta", name: "Terminal Pulo Gebang", type: "BUS" },
  { id: "sta-bandung", cityId: "bandung", name: "Stasiun Bandung", type: "TRAIN" },
  { id: "sta-leuwipanjang", cityId: "bandung", name: "Terminal Leuwipanjang", type: "BUS" },
  { id: "sta-lempuyangan", cityId: "yogyakarta", name: "Stasiun Lempuyangan", type: "TRAIN" },
  { id: "sta-yia", cityId: "yogyakarta", name: "Bandara Internasional Yogyakarta", type: "PLANE" },
  { id: "sta-giwangan", cityId: "yogyakarta", name: "Terminal Giwangan", type: "BUS" },
  { id: "sta-tawang", cityId: "semarang", name: "Stasiun Semarang Tawang", type: "TRAIN" },
  { id: "sta-ahmad-yani", cityId: "semarang", name: "Bandara Ahmad Yani", type: "PLANE" },
  { id: "sta-mangkang", cityId: "semarang", name: "Terminal Mangkang", type: "BUS" },
  { id: "sta-gubeng", cityId: "surabaya", name: "Stasiun Surabaya Gubeng", type: "TRAIN" },
  { id: "sta-juanda", cityId: "surabaya", name: "Bandara Juanda", type: "PLANE" },
  { id: "sta-purabaya", cityId: "surabaya", name: "Terminal Purabaya", type: "BUS" },
  { id: "sta-malang", cityId: "malang", name: "Stasiun Malang", type: "TRAIN" },
  { id: "sta-arjosari", cityId: "malang", name: "Terminal Arjosari", type: "BUS" },
] as const;

// Rute dari dan ke Jakarta. Durasi dalam menit, harga per orang. `number` jadi dasar nomor perjalanan.
export const routes = [
  { cityId: "yogyakarta", number: 72, train: [420, 350_000], bus: [540, 300_000], plane: [75, 800_000] },
  { cityId: "bandung", number: 30, train: [180, 150_000], bus: [210, 100_000], plane: null },
  { cityId: "semarang", number: 50, train: [360, 300_000], bus: [480, 250_000], plane: [65, 700_000] },
  { cityId: "surabaya", number: 90, train: [540, 450_000], bus: [720, 375_000], plane: [90, 900_000] },
  { cityId: "malang", number: 110, train: [840, 475_000], bus: [900, 400_000], plane: null },
] as const;

const hotel = (
  slug: string,
  cityId: string,
  name: string,
  area: string,
  stars: number,
  standardPrice: number, // per malam
  familyPrice: number,
) => ({ slug, cityId, name, area, stars, standardPrice, familyPrice });

// Slug "griya" mengikuti contoh ID di API.md. Griya Malioboro harus tetap yang termurah untuk keluarga di Malioboro (contoh di ERD.md).
export const hotels = [
  hotel("griya", "yogyakarta", "Griya Malioboro", "Malioboro", 3, 450_000, 750_000),
  hotel("pendopo-sosrowijayan", "yogyakarta", "Pendopo Sosrowijayan", "Malioboro", 4, 600_000, 1_100_000),
  hotel("omah-prawirotaman", "yogyakarta", "Omah Prawirotaman", "Prawirotaman", 3, 375_000, 650_000),
  hotel("wisma-kaliurang", "yogyakarta", "Wisma Lereng Kaliurang", "Kaliurang", 2, 250_000, 450_000),
  hotel("grha-thamrin", "jakarta", "Grha Thamrin Asri", "Thamrin", 4, 800_000, 1_400_000),
  hotel("pondok-cikini", "jakarta", "Pondok Cikini", "Cikini", 3, 450_000, 800_000),
  hotel("wisma-ancol", "jakarta", "Wisma Teluk Ancol", "Ancol", 3, 550_000, 950_000),
  hotel("inap-senen", "jakarta", "Inap Senen", "Senen", 2, 250_000, 450_000),
  hotel("griya-braga", "bandung", "Griya Braga", "Braga", 3, 450_000, 800_000),
  hotel("dago-asri", "bandung", "Dago Asri", "Dago", 4, 700_000, 1_200_000),
  hotel("lembang-hijau", "bandung", "Lembang Hijau", "Lembang", 3, 500_000, 900_000),
  hotel("inap-pasirkaliki", "bandung", "Inap Pasirkaliki", "Pasirkaliki", 2, 250_000, 450_000),
  hotel("kota-lama-inn", "semarang", "Kota Lama Inn", "Kota Lama", 3, 400_000, 700_000),
  hotel("simpang-lima", "semarang", "Grha Simpang Lima", "Simpang Lima", 4, 600_000, 1_050_000),
  hotel("candi-asri", "semarang", "Candi Asri", "Candi", 3, 400_000, 725_000),
  hotel("wisma-tawang", "semarang", "Wisma Tawang", "Tawang", 2, 225_000, 400_000),
  hotel("griya-tunjungan", "surabaya", "Griya Tunjungan", "Tunjungan", 4, 650_000, 1_150_000),
  hotel("inap-gubeng", "surabaya", "Inap Gubeng", "Gubeng", 3, 400_000, 700_000),
  hotel("darmo-asri", "surabaya", "Darmo Asri", "Darmo", 3, 450_000, 800_000),
  hotel("wisma-kenjeran", "surabaya", "Wisma Kenjeran", "Kenjeran", 2, 250_000, 450_000),
  hotel("ijen-asri", "malang", "Ijen Asri", "Ijen", 4, 600_000, 1_050_000),
  hotel("griya-kayutangan", "malang", "Griya Kayutangan", "Kayutangan", 3, 375_000, 650_000),
  hotel("batu-sejuk", "malang", "Batu Sejuk", "Batu", 3, 500_000, 900_000),
  hotel("inap-klojen", "malang", "Inap Klojen", "Klojen", 2, 225_000, 400_000),
];

const attraction = (
  slug: string,
  cityId: string,
  name: string,
  price: number,
  description: string,
  openTime = "09:00",
  closeTime = "17:00",
  closedDays: number[] = [], // 0 = Minggu
) => ({ id: `atr-${slug}`, cityId, name, price, description, openTime, closeTime, closedDays });

export const attractions = [
  attraction("taman-sari", "yogyakarta", "Taman Sari", 100_000, "Bekas taman istana dengan kolam dan lorong bawah tanah.", "09:00", "15:00"),
  attraction("keraton-yogyakarta", "yogyakarta", "Keraton Yogyakarta", 125_000, "Istana sultan dengan museum dan pertunjukan budaya.", "08:30", "14:30", [1]),
  attraction("prambanan", "yogyakarta", "Candi Prambanan", 175_000, "Kompleks candi Hindu dengan halaman luas.", "07:00", "17:00"),
  attraction("taman-pintar", "yogyakarta", "Taman Pintar", 120_000, "Wahana belajar sains untuk anak.", "08:30", "16:00", [1]),
  attraction("monas", "jakarta", "Monumen Nasional", 50_000, "Tugu dengan pelataran pandang dan museum sejarah.", "08:00", "16:00", [1]),
  attraction("dufan", "jakarta", "Dunia Fantasi Ancol", 250_000, "Taman hiburan dengan wahana untuk keluarga.", "10:00", "18:00"),
  attraction("tmii", "jakarta", "Taman Mini Indonesia Indah", 75_000, "Anjungan daerah dan museum dalam satu kawasan.", "06:00", "20:00"),
  attraction("ragunan", "jakarta", "Taman Margasatwa Ragunan", 25_000, "Kebun binatang yang rindang.", "07:00", "16:00", [1]),
  attraction("tangkuban-perahu", "bandung", "Tangkuban Perahu", 100_000, "Kawah gunung yang bisa didekati dari tepi.", "08:00", "17:00"),
  attraction("trans-studio", "bandung", "Trans Studio Bandung", 200_000, "Taman hiburan dalam ruangan.", "10:00", "18:00"),
  attraction("saung-udjo", "bandung", "Saung Angklung Udjo", 100_000, "Pertunjukan angklung yang mengajak penonton bermain.", "10:00", "17:00"),
  attraction("museum-geologi", "bandung", "Museum Geologi", 20_000, "Koleksi batuan dan fosil.", "09:00", "15:00", [5]),
  attraction("lawang-sewu", "semarang", "Lawang Sewu", 40_000, "Gedung bersejarah dengan ratusan pintu."),
  attraction("sam-poo-kong", "semarang", "Sam Poo Kong", 40_000, "Kelenteng bersejarah dengan halaman lapang.", "08:00", "20:00"),
  attraction("kota-lama", "semarang", "Museum Kota Lama", 30_000, "Cerita kawasan lama Semarang.", "09:00", "17:00", [1]),
  attraction("celosia", "semarang", "Taman Bunga Celosia", 50_000, "Taman bunga di perbukitan."),
  attraction("tugu-pahlawan", "surabaya", "Museum Sepuluh Nopember", 15_000, "Museum perjuangan di kompleks Tugu Pahlawan.", "08:00", "16:00", [1]),
  attraction("kebun-binatang-surabaya", "surabaya", "Kebun Binatang Surabaya", 20_000, "Kebun binatang di tengah kota.", "08:00", "16:00"),
  attraction("suroboyo-night", "surabaya", "Atlantis Land Kenjeran", 100_000, "Taman bermain di tepi pantai.", "12:00", "20:00"),
  attraction("house-of-sampoerna", "surabaya", "House of Sampoerna", 10_000, "Museum di bangunan kolonial.", "09:00", "19:00"),
  attraction("jatim-park-2", "malang", "Jatim Park 2", 150_000, "Kebun binatang dan museum satwa di Batu.", "08:30", "16:30"),
  attraction("museum-angkut", "malang", "Museum Angkut", 120_000, "Koleksi alat transportasi dari berbagai masa.", "12:00", "20:00"),
  attraction("bromo", "malang", "Taman Nasional Bromo Tengger Semeru", 300_000, "Matahari terbit di kaldera Bromo.", "03:00", "15:00"),
  attraction("jodipan", "malang", "Kampung Warna-Warni Jodipan", 10_000, "Kampung dengan rumah dicat warna-warni.", "07:00", "17:00"),
];
