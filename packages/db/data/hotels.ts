// Hotel di 18 kota. Nama dan lokasi hotel di bagian kedua asli; harga, rating, kamar, dan fasilitasnya contoh.
type Hotel = {
  slug: string;
  cityId: string;
  name: string;
  area: string;
  type: "Hotel" | "Resor";
  stars: number;
  rating: number; // nilai tamu 0-5
  standardPrice: number; // per malam, 2 orang
  familyPrice: number; // per malam, 4 orang
  description: string;
};

// Hotel fiktif untuk skenario demo
const demoHotel = (
  slug: string,
  cityId: string,
  name: string,
  area: string,
  stars: number,
  standardPrice: number,
  familyPrice: number,
  rating: number,
): Hotel => ({
  slug, cityId, name, area, type: "Hotel", stars, rating, standardPrice, familyPrice,
  description: `${name} di kawasan ${area}, cocok untuk menginap bersama keluarga.`,
});

const hotel = (
  slug: string,
  cityId: string,
  name: string,
  area: string,
  stars: number,
  rating: number,
  standardPrice: number,
  familyPrice: number,
  description: string,
  type: Hotel["type"] = "Hotel",
): Hotel => ({ slug, cityId, name, area, type, stars, rating, standardPrice, familyPrice, description });

export const hotels: Hotel[] = [
  // Slug "griya" mengikuti contoh ID di API.md. Griya Malioboro harus tetap yang termurah untuk keluarga di Malioboro,
  // dan Wisma Lereng Kaliurang yang termurah di Yogyakarta (contoh di ERD.md dan kunci jawaban evaluasi).
  demoHotel("griya", "yogyakarta", "Griya Malioboro", "Malioboro", 3, 450_000, 750_000, 4.4),
  demoHotel("pendopo-sosrowijayan", "yogyakarta", "Pendopo Sosrowijayan", "Malioboro", 4, 600_000, 1_100_000, 4.5),
  demoHotel("omah-prawirotaman", "yogyakarta", "Omah Prawirotaman", "Prawirotaman", 3, 375_000, 650_000, 4.3),
  demoHotel("wisma-kaliurang", "yogyakarta", "Wisma Lereng Kaliurang", "Kaliurang", 2, 250_000, 450_000, 4),
  demoHotel("grha-thamrin", "jakarta", "Grha Thamrin Asri", "Thamrin", 4, 800_000, 1_400_000, 4.4),
  demoHotel("pondok-cikini", "jakarta", "Pondok Cikini", "Cikini", 3, 450_000, 800_000, 4.2),
  demoHotel("wisma-ancol", "jakarta", "Wisma Teluk Ancol", "Ancol", 3, 550_000, 950_000, 4.1),
  demoHotel("inap-senen", "jakarta", "Inap Senen", "Senen", 2, 250_000, 450_000, 3.8),
  demoHotel("griya-braga", "bandung", "Griya Braga", "Braga", 3, 450_000, 800_000, 4.3),
  demoHotel("dago-asri", "bandung", "Dago Asri", "Dago", 4, 700_000, 1_200_000, 4.5),
  demoHotel("lembang-hijau", "bandung", "Lembang Hijau", "Lembang", 3, 500_000, 900_000, 4.3),
  demoHotel("inap-pasirkaliki", "bandung", "Inap Pasirkaliki", "Pasirkaliki", 2, 250_000, 450_000, 3.9),
  demoHotel("kota-lama-inn", "semarang", "Kota Lama Inn", "Kota Lama", 3, 400_000, 700_000, 4.2),
  demoHotel("simpang-lima", "semarang", "Grha Simpang Lima", "Simpang Lima", 4, 600_000, 1_050_000, 4.4),
  demoHotel("candi-asri", "semarang", "Candi Asri", "Candi", 3, 400_000, 725_000, 4.1),
  demoHotel("wisma-tawang", "semarang", "Wisma Tawang", "Tawang", 2, 225_000, 400_000, 3.8),
  demoHotel("griya-tunjungan", "surabaya", "Griya Tunjungan", "Tunjungan", 4, 650_000, 1_150_000, 4.4),
  demoHotel("inap-gubeng", "surabaya", "Inap Gubeng", "Gubeng", 3, 400_000, 700_000, 4.1),
  demoHotel("darmo-asri", "surabaya", "Darmo Asri", "Darmo", 3, 450_000, 800_000, 4.2),
  demoHotel("wisma-kenjeran", "surabaya", "Wisma Kenjeran", "Kenjeran", 2, 250_000, 450_000, 3.8),
  demoHotel("ijen-asri", "malang", "Ijen Asri", "Ijen", 4, 600_000, 1_050_000, 4.5),
  demoHotel("griya-kayutangan", "malang", "Griya Kayutangan", "Kayutangan", 3, 375_000, 650_000, 4.3),
  demoHotel("batu-sejuk", "malang", "Batu Sejuk", "Batu", 3, 500_000, 900_000, 4.4),
  demoHotel("inap-klojen", "malang", "Inap Klojen", "Klojen", 2, 225_000, 400_000, 3.9),

  // ===== Jawa =====
  hotel("indonesia-kempinski", "jakarta", "Hotel Indonesia Kempinski", "Thamrin", 5, 4.8, 2_600_000, 4_800_000, "Hotel bersejarah tahun 1962 di Bundaran HI, di pusat bisnis Jakarta."),
  hotel("santika-slipi", "jakarta", "Hotel Santika Premiere Slipi", "Slipi", 4, 4.5, 850_000, 1_500_000, "Hotel di Jakarta Barat, dekat jalan tol menuju bandara."),
  hotel("savoy-homann", "bandung", "Savoy Homann", "Asia Afrika", 4, 4.4, 750_000, 1_350_000, "Bangunan art deco di Jalan Asia Afrika, tempat menginap tamu Konferensi Asia Afrika 1955."),
  hotel("padma-bandung", "bandung", "Padma Hotel Bandung", "Ciumbuleuit", 5, 4.8, 1_900_000, 3_400_000, "Resor di lereng lembah Ciumbuleuit dengan udara sejuk dan pemandangan hutan.", "Resor"),
  hotel("gumaya", "semarang", "Gumaya Tower Hotel", "Gajah Mada", 5, 4.6, 850_000, 1_550_000, "Hotel bertingkat di Jalan Gajah Mada, di antara Simpang Lima dan Kota Lama."),
  hotel("dafam-semarang", "semarang", "Hotel Dafam Semarang", "Imam Bonjol", 3, 4.2, 425_000, 760_000, "Hotel di Jalan Imam Bonjol, tidak jauh dari stasiun dan Kota Lama."),
  hotel("tentrem", "yogyakarta", "Hotel Tentrem Yogyakarta", "Jetis", 5, 4.8, 2_100_000, 3_800_000, "Hotel mewah bernuansa Jawa di Jalan P. Mangkubumi, sebelah utara Tugu."),
  hotel("grand-inna-malioboro", "yogyakarta", "Grand Inna Malioboro", "Malioboro", 4, 4.4, 850_000, 1_550_000, "Hotel tua di ujung utara Jalan Malioboro, dekat Stasiun Yogyakarta."),
  hotel("majapahit", "surabaya", "Hotel Majapahit Surabaya", "Tunjungan", 5, 4.7, 1_250_000, 2_300_000, "Bangunan kolonial tahun 1910 di Jalan Tunjungan, lokasi peristiwa perobekan bendera 1945."),
  hotel("santika-gubeng", "surabaya", "Hotel Santika Premiere Gubeng", "Gubeng", 4, 4.5, 720_000, 1_300_000, "Hotel di dekat Stasiun Surabaya Gubeng, praktis untuk melanjutkan perjalanan kereta."),
  hotel("tugu-malang", "malang", "Hotel Tugu Malang", "Tugu", 4, 4.7, 1_100_000, 2_000_000, "Hotel berisi koleksi seni dan barang antik, menghadap Alun-Alun Tugu."),
  hotel("pelangi", "malang", "Hotel Pelangi", "Alun-Alun Merdeka", 3, 4.1, 400_000, 720_000, "Hotel peninggalan zaman kolonial di sisi selatan Alun-Alun Merdeka."),

  // ===== Sumatra =====
  hotel("hermes-palace", "banda-aceh", "Hermes Palace Hotel", "Lampineung", 4, 4.4, 700_000, 1_250_000, "Hotel di Jalan T. Panglima Nyak Makam, sekitar 10 menit dari Masjid Raya Baiturrahman."),
  hotel("the-pade", "banda-aceh", "The Pade Hotel", "Darul Imarah", 4, 4.5, 750_000, 1_350_000, "Hotel tenang di Jalan Soekarno-Hatta dengan halaman yang luas."),
  hotel("paviliun-seulawah", "banda-aceh", "Hotel Paviliun Seulawah", "Pusat Kota", 3, 4, 420_000, 760_000, "Hotel di pusat kota, dekat Masjid Raya Baiturrahman dan Museum Aceh."),
  hotel("grand-inna-medan", "medan", "Grand Inna Medan", "Kesawan", 4, 4.3, 600_000, 1_100_000, "Hotel di Jalan Balai Kota, berhadapan dengan Lapangan Merdeka dan kawasan tua Kesawan."),
  hotel("santika-dyandra", "medan", "Hotel Santika Premiere Dyandra", "Petisah", 4, 4.6, 800_000, 1_450_000, "Hotel besar di pusat Medan yang menyatu dengan gedung pertemuan."),
  hotel("antares-medan", "medan", "Hotel Antares", "Sisingamangaraja", 3, 3.9, 350_000, 630_000, "Hotel sederhana di Jalan Sisingamangaraja, dekat Istana Maimun dan Masjid Raya."),
  hotel("mercure-padang", "padang", "Mercure Padang", "Pantai Padang", 4, 4.5, 750_000, 1_350_000, "Hotel di Jalan Purus, beberapa langkah dari Pantai Padang."),
  hotel("ibis-padang", "padang", "ibis Padang", "Taman Siswa", 3, 4.3, 430_000, 780_000, "Hotel jaringan dengan kamar ringkas di sisi utara kota."),
  hotel("bintang-padang", "padang", "Hotel Bintang", "Pulau Karam", 2, 3.8, 200_000, 360_000, "Penginapan hemat di Jalan Bandar Pulau Karam, dekat kawasan kuliner Pondok."),
  hotel("novotel-palembang", "palembang", "Novotel Palembang", "R. Sukamto", 4, 4.5, 750_000, 1_350_000, "Hotel keluarga dengan halaman luas di Jalan R. Sukamto."),
  hotel("aryaduta-palembang", "palembang", "Hotel Aryaduta Palembang", "POM IX", 5, 4.5, 900_000, 1_650_000, "Hotel di Jalan POM IX yang terhubung dengan pusat belanja."),
  hotel("zuri-express-palembang", "palembang", "Zuri Express Palembang", "Dr. M. Isa", 2, 4.1, 300_000, 540_000, "Hotel hemat di Jalan Dr. M. Isa untuk singgah semalam."),
  hotel("novotel-lampung", "bandar-lampung", "Novotel Lampung", "Teluk Betung", 4, 4.5, 800_000, 1_450_000, "Hotel di Teluk Betung dengan pemandangan Teluk Lampung."),
  hotel("horison-lampung", "bandar-lampung", "Hotel Horison Lampung", "Tanjungkarang", 4, 4.2, 520_000, 950_000, "Hotel di Tanjungkarang, dekat stasiun kereta dan pusat oleh-oleh."),
  hotel("bukit-randu", "bandar-lampung", "Hotel Bukit Randu", "Bukit Randu", 3, 4.1, 480_000, 870_000, "Hotel di atas bukit dengan restoran yang menghadap kota."),

  // ===== Bali dan Nusa Tenggara =====
  hotel("ramayana-kuta", "denpasar", "Ramayana Resort Kuta", "Kuta", 4, 4.5, 950_000, 1_700_000, "Resor di Jalan Bakung Sari, bisa berjalan kaki ke Pantai Kuta.", "Resor"),
  hotel("hyatt-regency-bali", "denpasar", "Hyatt Regency Bali", "Sanur", 5, 4.8, 2_600_000, 4_700_000, "Resor tepi pantai di Jalan Danau Tamblingan, Sanur, dengan taman tropis.", "Resor"),
  hotel("bucu-view", "denpasar", "Bucu View Resort", "Ubud", 3, 4.3, 600_000, 1_100_000, "Resor kecil di Jalan Bisma, dekat pusat Ubud dan persawahan.", "Resor"),
  hotel("aston-denpasar", "denpasar", "Aston Denpasar", "Gatot Subroto", 4, 4.4, 550_000, 1_000_000, "Hotel kota di Jalan Gatot Subroto Barat, di luar keramaian kawasan pantai."),
  hotel("holiday-resort-lombok", "lombok", "Holiday Resort Lombok", "Senggigi", 4, 4.4, 900_000, 1_600_000, "Resor tepi pantai di Mangsit, sebelah utara Senggigi.", "Resor"),
  hotel("puri-saron", "lombok", "Puri Saron Senggigi", "Senggigi", 3, 4.1, 500_000, 900_000, "Hotel tepi pantai di Kerandangan dengan suasana tenang."),
  hotel("jivana-resort", "lombok", "Jivana Resort", "Kuta Mandalika", 4, 4.5, 950_000, 1_700_000, "Resor di Kuta Lombok, dekat Pantai Mandalika dan Bukit Merese.", "Resor"),
  hotel("jayakarta-komodo", "labuan-bajo", "The Jayakarta Suites Komodo Flores", "Pantai Pede", 4, 4.4, 1_100_000, 1_950_000, "Hotel tepi pantai di Jalan Pantai Pede dengan pemandangan pulau-pulau.", "Resor"),
  hotel("laprima", "labuan-bajo", "Laprima Hotel", "Pantai Pede", 4, 4.2, 750_000, 1_350_000, "Hotel di Pantai Pede, sekitar 10 menit dari pelabuhan."),
  hotel("komodo-indah", "labuan-bajo", "Komodo Indah Hotel", "Pelabuhan", 2, 3.9, 280_000, 500_000, "Penginapan hemat di selatan pelabuhan, praktis untuk naik kapal pagi."),

  // ===== Kalimantan, Sulawesi, Papua =====
  hotel("mercure-pontianak", "pontianak", "Mercure Pontianak City Center", "Ahmad Yani", 4, 4.5, 750_000, 1_350_000, "Hotel di Jalan Ahmad Yani, dekat Museum Kalimantan Barat."),
  hotel("ibis-pontianak", "pontianak", "ibis Pontianak City Center", "Ahmad Yani", 3, 4.3, 430_000, 780_000, "Hotel jaringan dengan kamar ringkas di pusat Pontianak."),
  hotel("hotel-kini", "pontianak", "Hotel Kini", "Nusa Indah", 3, 4, 380_000, 690_000, "Hotel di Jalan Nusa Indah, dekat pasar dan tepian Sungai Kapuas."),
  hotel("novotel-balikpapan", "balikpapan", "Novotel Balikpapan", "Klandasan", 4, 4.5, 900_000, 1_600_000, "Hotel di Jalan Brigjen Ery Suparjan, dekat pantai dan pusat belanja."),
  hotel("gran-senyiur", "balikpapan", "Hotel Gran Senyiur", "Klandasan", 5, 4.6, 950_000, 1_750_000, "Hotel berbintang lima dengan ukiran kayu dan restoran di lantai atas."),
  hotel("maxone-balikpapan", "balikpapan", "MaxOne Hotel Balikpapan", "Damai", 3, 4.1, 380_000, 690_000, "Hotel bergaya muda di kawasan Damai, di antara bandara dan pusat kota."),
  hotel("aston-makassar", "makassar", "Aston Makassar", "Losari", 4, 4.4, 650_000, 1_200_000, "Hotel di Jalan Sultan Hasanuddin, dekat Pantai Losari dan Fort Rotterdam."),
  hotel("ibis-makassar", "makassar", "ibis Makassar City Center", "Losari", 3, 4.2, 400_000, 720_000, "Hotel jaringan di Jalan Maipa, bisa berjalan kaki ke Pantai Losari."),
  hotel("favor-makassar", "makassar", "Favor Hotel Makassar", "Lasinrang", 3, 4.1, 310_000, 560_000, "Hotel sederhana di Jalan Lasinrang, dikelilingi tempat makan khas Makassar."),
  hotel("swissbel-papua", "jayapura", "Swiss-Belhotel Papua", "Pasifik Permai", 4, 4.5, 1_100_000, 1_950_000, "Hotel di Jalan Pasifik Permai yang menghadap Teluk Jayapura."),
  hotel("aston-jayapura", "jayapura", "Aston Jayapura", "Percetakan Negara", 4, 4.3, 850_000, 1_550_000, "Hotel di pusat Jayapura dengan ruang pertemuan dan restoran."),
  hotel("hom-abepura", "jayapura", "@HOM Premiere Abepura", "Abepura", 3, 4.2, 620_000, 1_100_000, "Hotel di Abepura, di jalur antara Bandara Sentani dan pusat kota."),
];
