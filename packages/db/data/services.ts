// Kereta, bus, dan travel antarkota beserta kota yang dilalui. Setiap pasangan stasiun di `stops` bisa dipesan.
// Nama, rute, dan lama perjalanan kereta mengikuti Wikipedia (rata-rata Gapeka 2025). Nomor, jam berangkat,
// harga, dan lama perjalanan bus adalah contoh.

// Perhentian: ID stasiun yang bisa dipesan, atau nama kota yang hanya dilewati, beserta menit sejak berangkat.
export type Stop = readonly [place: string, minutes: number];

export type Service = {
  mode: "TRAIN" | "BUS";
  operator: string;
  name: string; // nama kereta, atau nama operator untuk bus
  code: string; // awalan ID, dan awalan kode perjalanan untuk bus
  number: number; // nomor pertama; pergi genap/ganjil bergantian dengan pulang
  class: string;
  price: number; // dari ujung ke ujung, per orang
  facilities: string[];
  departures: string[]; // jam lokal dari perhentian pertama
  returns: string[]; // jam lokal dari perhentian terakhir
  stops: readonly Stop[];
};

const EXECUTIVE = ["AC", "Stopkontak", "Kursi rebah", "Kereta makan"];
const ECONOMY = ["AC", "Stopkontak", "Kereta makan"];
const COACH = ["AC", "Toilet", "Kursi rebah", "Selimut"];
const PATAS = ["AC", "Kursi rebah"];

const train = (
  name: string,
  number: number,
  cls: "Eksekutif" | "Ekonomi" | "Premium Economy",
  price: number,
  departures: string[],
  returns: string[],
  stops: Stop[],
): Service => ({
  mode: "TRAIN",
  operator: cls === "Premium Economy" ? "KCIC" : "KAI",
  name,
  code: "KA",
  number,
  class: cls,
  price,
  facilities: cls === "Eksekutif" ? EXECUTIVE : ECONOMY,
  departures,
  returns,
  stops,
});

const bus = (
  name: string,
  code: string,
  cls: "Eksekutif" | "Patas" | "Travel",
  price: number,
  departures: string[],
  returns: string[],
  stops: Stop[],
  number = 10,
): Service => ({
  mode: "BUS",
  operator: name,
  name,
  code,
  number,
  class: cls,
  price,
  facilities: cls === "Eksekutif" ? COACH : PATAS,
  departures,
  returns,
  stops,
});

export const services: Service[] = [
  // ===== Kereta di Jawa =====
  train("Anggrek", 1, "Eksekutif", 700_000, ["08:20", "20:30"], ["08:15", "20:15"], [
    ["sta-gambir", 0], ["Cirebon", 150], ["sta-tawang", 300], ["sta-pasarturi", 465],
  ]),
  train("Argo Semeru", 7, "Eksekutif", 680_000, ["06:20"], ["07:30"], [
    ["sta-gambir", 0], ["Cirebon", 160], ["Purwokerto", 270], ["sta-tugu", 375], ["Solo", 425], ["Madiun", 500], ["sta-gubeng", 622],
  ]),
  // Argo Lawu pagi hanya berjalan ke arah Jakarta
  train("Argo Lawu", 13, "Eksekutif", 600_000, ["09:20"], [], [
    ["sta-tugu", 0], ["Purwokerto", 105], ["Cirebon", 215], ["sta-gambir", 365],
  ]),
  train("Muria", 17, "Eksekutif", 420_000, ["07:10", "17:05"], ["06:00", "16:00"], [
    ["sta-gambir", 0], ["Cirebon", 160], ["Pekalongan", 250], ["sta-tawang", 318],
  ]),
  train("Gajayana", 35, "Eksekutif", 720_000, ["18:40"], ["14:55"], [
    ["sta-gambir", 0], ["Cirebon", 160], ["Purwokerto", 270], ["sta-tugu", 375], ["Solo", 425], ["Madiun", 500], ["sta-malang", 733],
  ]),
  train("Parahyangan", 41, "Eksekutif", 250_000, ["06:45", "12:40", "18:20"], ["06:30", "11:20", "16:35"], [
    ["sta-gambir", 0], ["Bekasi", 30], ["sta-bandung", 179],
  ]),
  train("Whoosh", 1001, "Premium Economy", 275_000, ["07:25", "12:25", "17:25"], ["08:40", "13:40", "18:40"], [
    ["sta-halim", 0], ["sta-tegalluar", 47],
  ]),
  train("Argo Wilis", 5, "Eksekutif", 640_000, ["07:40"], ["08:15"], [
    ["sta-bandung", 0], ["Tasikmalaya", 165], ["sta-tugu", 385], ["Solo", 435], ["Madiun", 505], ["sta-gubeng", 583],
  ]),
  train("Lodaya", 79, "Ekonomi", 290_000, ["06:30", "18:10"], ["07:55", "19:10"], [
    ["sta-bandung", 0], ["Tasikmalaya", 170], ["Kroya", 300], ["sta-tugu", 420],
  ]),
  train("Malabar", 91, "Ekonomi", 360_000, ["07:20"], ["07:50"], [
    ["sta-bandung", 0], ["Tasikmalaya", 170], ["sta-tugu", 420], ["Solo", 475], ["Madiun", 555], ["sta-malang", 770],
  ]),
  train("Harina", 131, "Ekonomi", 330_000, ["05:55"], ["07:00"], [
    ["sta-bandung", 0], ["Cirebon", 215], ["sta-tawang", 405], ["sta-pasarturi", 636],
  ]),
  train("Sancaka", 83, "Eksekutif", 260_000, ["06:45", "17:20"], ["07:30", "17:30"], [
    ["sta-tugu", 0], ["Solo", 50], ["Madiun", 125], ["sta-gubeng", 240],
  ]),
  train("Joglosemarkerto", 185, "Ekonomi", 90_000, ["07:15", "13:20"], ["07:00", "14:40"], [
    ["sta-tugu", 0], ["Solo", 55], ["sta-tawang", 170],
  ]),
  train("Arjuno", 247, "Ekonomi", 60_000, ["10:30", "16:45"], ["07:30", "13:30"], [
    ["sta-gubeng", 0], ["Sidoarjo", 30], ["sta-malang", 115],
  ]),

  // ===== Kereta di Sumatra =====
  train("Rajabasa", 301, "Ekonomi", 45_000, ["08:30"], ["08:30"], [
    ["sta-kertapati", 0], ["Prabumulih", 100], ["Baturaja", 230], ["Kotabumi", 420], ["sta-tanjungkarang", 560],
  ]),

  // ===== Bus dan travel di Jawa =====
  bus("Primajasa", "PJ", "Patas", 110_000, ["06:00", "12:00", "17:00"], ["06:00", "12:00", "17:00"], [
    ["sta-pulo-gebang", 0], ["Purwakarta", 100], ["sta-leuwipanjang", 180],
  ]),
  bus("Cititrans", "CT", "Travel", 175_000, ["07:00", "13:00", "18:00"], ["07:00", "13:00", "18:00"], [
    ["sta-pool-jakarta", 0], ["sta-pool-bandung", 165],
  ]),
  bus("Rosalia Indah", "RI", "Eksekutif", 260_000, ["08:00", "19:00"], ["07:30", "19:30"], [
    ["sta-pulo-gebang", 0], ["Cirebon", 180], ["Tegal", 255], ["sta-mangkang", 420],
  ]),
  bus("Budiman", "BD", "Eksekutif", 170_000, ["07:00", "18:30"], ["07:00", "18:30"], [
    ["sta-leuwipanjang", 0], ["Tasikmalaya", 180], ["Purworejo", 450], ["sta-giwangan", 540],
  ]),
  bus("Nusantara", "NS", "Patas", 85_000, ["07:00", "14:00"], ["08:00", "15:00"], [
    ["sta-mangkang", 0], ["Magelang", 125], ["sta-giwangan", 195],
  ]),
  bus("Jaya Utama", "JU", "Patas", 150_000, ["07:30", "19:00"], ["07:30", "19:00"], [
    ["sta-mangkang", 0], ["Kudus", 80], ["Tuban", 265], ["sta-purabaya", 390],
  ]),
  bus("Sugeng Rahayu", "SR", "Patas", 130_000, ["07:00", "20:00"], ["07:00", "20:00"], [
    ["sta-giwangan", 0], ["Solo", 90], ["Madiun", 225], ["sta-purabaya", 420],
  ]),
  bus("Tentrem", "TT", "Patas", 40_000, ["09:00", "14:00", "18:00"], ["06:00", "11:00", "16:00"], [
    ["sta-purabaya", 0], ["Pandaan", 60], ["sta-arjosari", 135],
  ]),

  // ===== Bus antarpulau dan Sumatra =====
  bus("Gunung Harta", "GH", "Eksekutif", 250_000, ["05:30", "18:00"], ["06:00", "18:30"], [
    ["sta-purabaya", 0], ["Probolinggo", 120], ["Banyuwangi", 420], ["sta-mengwi", 720],
  ]),
  bus("Gunung Harta", "GH", "Eksekutif", 260_000, ["05:00", "17:30"], ["06:30", "19:00"], [
    ["sta-arjosari", 0], ["Jember", 240], ["Banyuwangi", 420], ["sta-mengwi", 750],
  ], 20),
  bus("Titian Mas", "TM", "Eksekutif", 225_000, ["07:00"], ["08:00"], [
    ["sta-mengwi", 0], ["Padangbai", 90], ["Lembar", 450], ["sta-mandalika", 510],
  ]),
  bus("DAMRI", "DM", "Eksekutif", 275_000, ["08:00", "21:00"], ["08:00", "21:00"], [
    ["sta-pulo-gebang", 0], ["Merak", 150], ["Bakauheni", 300], ["sta-rajabasa", 450],
  ]),
  bus("ALS", "AL", "Eksekutif", 750_000, ["10:00"], ["09:00"], [
    ["sta-amplas", 0], ["Pekanbaru", 780], ["Jambi", 1320], ["sta-alang-alang-lebar", 1740], ["sta-rajabasa", 2130], ["sta-pulo-gebang", 2640],
  ]),
  bus("Sempati Star", "SS", "Eksekutif", 320_000, ["08:00", "20:30"], ["08:00", "21:00"], [
    ["sta-batoh", 0], ["Sigli", 120], ["Lhokseumawe", 300], ["Langsa", 480], ["sta-amplas", 660],
  ]),
  bus("NPM", "NP", "Eksekutif", 380_000, ["10:00"], ["10:00"], [
    ["sta-anak-air", 0], ["Bukittinggi", 150], ["Padangsidimpuan", 600], ["sta-amplas", 1140],
  ]),
  bus("Yoanda Prima", "YP", "Eksekutif", 350_000, ["09:00"], ["09:00"], [
    ["sta-anak-air", 0], ["Solok", 90], ["Muaro Bungo", 480], ["sta-alang-alang-lebar", 1080],
  ]),
  bus("ANS", "AN", "Eksekutif", 480_000, ["10:00"], ["10:00"], [
    ["sta-anak-air", 0], ["Muaro Bungo", 480], ["Lubuklinggau", 780], ["Bandar Lampung", 1320], ["sta-pulo-gebang", 1800],
  ]),
];
