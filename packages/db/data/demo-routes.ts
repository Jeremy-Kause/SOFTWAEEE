// Rentang tanggal katalog dan lima rute demo dari Jakarta. Operatornya fiktif dan jadwalnya tidak boleh berubah:
// skenario lomba, kunci jawaban evaluasi, dan contoh di Docs/ERD.md memakai ID dan harganya.

export const FIRST_DATE = "2027-01-01";
export const DAYS = 90; // sampai 31 Maret 2027

// Rute dari dan ke Jakarta. Durasi dalam menit, harga per orang. `number` jadi dasar nomor perjalanan.
export const routes = [
  { cityId: "yogyakarta", number: 72, train: [420, 350_000], bus: [540, 300_000], plane: [75, 800_000], via: ["Cirebon", "Purwokerto"] },
  { cityId: "bandung", number: 30, train: [180, 150_000], bus: [210, 100_000], plane: null, via: ["Purwakarta"] },
  { cityId: "semarang", number: 50, train: [360, 300_000], bus: [480, 250_000], plane: [65, 700_000], via: ["Cirebon", "Pekalongan"] },
  { cityId: "surabaya", number: 90, train: [540, 450_000], bus: [720, 375_000], plane: [90, 900_000], via: ["Cirebon", "Semarang"] },
  { cityId: "malang", number: 110, train: [840, 475_000], bus: [900, 400_000], plane: null, via: ["Semarang", "Surabaya"] },
] as const;
