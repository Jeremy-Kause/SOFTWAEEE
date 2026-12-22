# Skema database TRAVELWAEEE

Database: Postgres, diakses lewat Prisma 7. Lokal dijalankan dengan Docker, demo memakai Neon. Semua data bersifat sintetis.

Skema berisi **28 tabel aplikasi** ditambah **4 tabel login** (Better Auth). **Sumber kebenarannya adalah [`packages/db/prisma/schema.prisma`](../packages/db/prisma/schema.prisma)**; dokumen ini menjelaskan aturan dan alasan rancangannya, tidak mengulang kodenya. Data apa yang perlu diisi, jumlah, dan sumbernya ada di [DATA.md](./DATA.md). Tabel baru masuk lewat migrasi `20261217120000_travel_schema`.

## Aturan umum

- **Uang** selalu `Int` dalam rupiah bulat. Tidak ada desimal.
- **ID data master** berupa teks yang mudah dibaca dengan awalan: `cty_`, `hub_`, `area_`, `op_`, `sch_`, `trp_`, `htl_`, `rm_`, `rate_`, `atr_`, `tkt_`. ID perjalanan memuat tanggalnya: `trp_ga204_20270205`.
- **ID data transaksi** berupa UUID. Kode pemesanan per e-tiket (`BookingItem.code`) berupa teks pendek, misalnya `TWX7K2P`.
- **Waktu.** Kolom `DateTime` menyimpan UTC. Tanggal tanpa jam memakai `@db.Date`. Jam yang berlaku di tempatnya (`Schedule.departTime`, `Hotel.checkInTime`) disimpan sebagai teks `HH:mm` waktu lokal dan dibaca bersama `City.timezone`. Durasi perjalanan dihitung dari selisih UTC, bukan dari selisih jam tampilan, karena WIB dan WITA berbeda satu jam.
- **Waktu "sekarang"** di logika aplikasi diambil dari `DEMO_NOW` (lewat `packages/core/src/clock.ts`), bukan dari jam server, supaya demo selalu menghasilkan angka yang sama. **Kecuali** kedaluwarsa persetujuan, batas penahanan 15 menit, kunci PIN, dan sesi login, yang wajib memakai jam server; dengan waktu tetap, semuanya tidak akan pernah kedaluwarsa.
- **Nilai enum** mengikuti kontrak API, jadi sebagian berbahasa Indonesia (`pesawat`, `eksekutif`, `pulang_pergi`, `hemat`) dan sisanya berbahasa Inggris (`held`, `adult`, `confirmed`).
- **Foreign key** dipasang pada data master dan pada `PlanItem` ke `TripFare`, `Rate`, dan `AttractionTicket` (dengan `Restrict`, jadi data master yang dipakai rencana tidak bisa terhapus diam-diam). Kolom `userId` dan `sessionId` di tabel transaksi adalah UUID biasa tanpa foreign key.
- **Daftar bertipe array** (`tags`, `facilities`, `photos`, `childAges`) selalu berisi `[]` bila kosong, tidak `null`.

## Daftar tabel

| Kelompok | Tabel | Isi | Diisi oleh |
| --- | --- | --- | --- |
| Lokasi | `cities` | Kota, zona waktu, koordinat | Seed |
| | `hubs` | Bandara, stasiun, terminal, pelabuhan | Seed |
| | `areas` | Area menginap | Seed |
| Transportasi | `operators` | Operator fiktif per moda | Seed |
| | `schedules` | Jadwal tetap, jam berangkat lokal, hari operasi | Generator |
| | `fares` | Tarif per kelas: harga dasar, bagasi, aturan refund | Generator |
| | `trips` | Satu jadwal pada satu tanggal: berangkat dan tiba | Generator |
| | `trip_fares` | Kursi tersisa dan harga per kelas per perjalanan | Generator (kursi berkurang saat ditahan) |
| | `passenger_rules` | Aturan dewasa, anak, bayi per moda | Seed |
| Hotel | `hotels` | Properti, jam check-in dan check-out, kebijakan anak | Generator |
| | `rooms` | Tipe kamar dan kapasitasnya | Generator |
| | `rates` | Paket harga (sarapan, refund) | Generator |
| | `rate_nights` | Kamar tersisa dan harga per paket per malam | Generator (kamar berkurang saat ditahan) |
| | `hotel_reviews` | Ulasan, termasuk jebakan prompt injection | Generator |
| Wisata (P1) | `attractions` | Tempat wisata dan jam bukanya | Generator |
| | `attraction_tickets` | Jenis tiket dan harga dasar | Generator |
| | `ticket_days` | Kuota dan harga per tanggal kunjungan | Generator (kuota berkurang saat ditahan) |
| Akun | `profiles` | Akun demo: telepon, saldo, hash PIN | Seed |
| | `travelers` | Traveler tersimpan | Seed |
| Login | `user`, `session`, `account`, `verification` | Akun, sesi, hash password (Better Auth) | Better Auth, seed |
| Rencana | `trip_briefs` | Ringkasan perjalanan dari percakapan atau formulir | Aplikasi |
| | `plans` | Rencana perjalanan: bundle dari agen atau pesanan manual | Aplikasi |
| | `plan_items` | Komponen rencana: transportasi, hotel, wisata | Aplikasi |
| | `plan_passengers` | Penumpang dan tipenya | Aplikasi |
| | `approvals` | Persetujuan bundle dan pembayaran | Aplikasi |
| | `bookings` | Hasil pembayaran, sekaligus riwayat bayar | Aplikasi |
| | `booking_items` | E-tiket per item | Aplikasi |
| Agen | `agent_sessions` | Satu percakapan dengan agen | Aplikasi |
| | `agent_messages` | Pesan dan panggilan tool (jejak kerja) | Aplikasi |

Data master **tidak punya CRUD**. Saat aplikasi berjalan, data master hanya berubah dalam tiga cara: stok (`seatsLeft`, `roomsLeft`, `quotaLeft`) berkurang saat rencana ditahan dan kembali saat tahanan habis, saldo `profiles.balance` berkurang saat bayar, dan endpoint demo menjalankan skenario yang sudah ditulis sebelumnya.

## Pemetaan dari DATA.md

DATA.md memakai istilah Indonesia untuk analisis. Nama sebenarnya di skema memakai bahasa Inggris.

| Di DATA.md | Di skema |
| --- | --- |
| Kota, Simpul transportasi, Area menginap | `cities`, `hubs`, `areas` |
| Operator, Jadwal tetap, Tarif per kelas | `operators`, `schedules`, `fares` |
| Perjalanan per tanggal | `trips` (waktu) dan `trip_fares` (kursi dan harga per kelas) |
| Aturan penumpang | `passenger_rules` |
| Properti, Tipe kamar, Paket harga, Ketersediaan per malam, Ulasan | `hotels`, `rooms`, `rates`, `rate_nights`, `hotel_reviews` |
| Atraksi, Jenis tiket, Kuota per tanggal | `attractions`, `attraction_tickets`, `ticket_days` |
| Profil dan dompet, Traveler tersimpan | `profiles`, `travelers` |
| Rencana perjalanan, Item rencana | `plans`, `plan_items`, `plan_passengers` |
| Persetujuan | `approvals` |
| Pembayaran, Pesanan dan e-tiket | `bookings`, `booking_items` |
| Ringkasan perjalanan | `trip_briefs` |
| Sesi, Pesan, Jejak tool | `agent_sessions`, `agent_messages` (jejak tool ada di kolom `parts`) |
| Bundle | `plans` dengan `source = agent`, `briefId`, `label`, dan `reason` |

## Yang berbeda dari DATA.md

- **Pembayaran digabung ke `bookings`.** `idempotencyKey`, `paidAt`, dan `total` ada di sana. Metode selalu saldo, jadi tidak ada kolomnya. Riwayat bayar dibaca dari `bookings`.
- **Total rencana tidak disimpan.** Total dihitung `packages/core` dari item. Saat ditahan, harga dikunci di `plan_items.lockedSubtotal`, dan total yang disetujui tersalin utuh di `approvals.payload`.
- **`missingFields` tidak disimpan.** Daftar kolom `trip_briefs` yang masih kosong dihitung kode setiap kali.
- **Email profil** ada di `user.email`, tidak diulang di `profiles`.
- **Jumlah kamar, nama tipe penumpang, dan jarak** dihitung kode, tidak disimpan.
- **Kalender harga (libur 2027)** adalah masukan generator di `packages/db/data/base/`, bukan tabel.
- **Belum dibuat:** jenis tarif (promo, reguler, fleksibel), titik naik dan turun bus, jumlah porsi sarapan, kelas Sleeper, dan penimpaan aturan penumpang per operator. Semuanya P1 ke bawah dan bisa ditambah lewat migrasi baru tanpa mengubah tabel yang ada.
- **Tidak ada di database:** pemakaian token model dan skenario evaluasi (ada di `packages/evals`).

## Hal yang tidak bisa dijaga Prisma

Aturan berikut dicek di kode (`packages/core` atau validasi Zod), atau lewat migrasi SQL kalau tim mau:

- `seatsLeft`, `roomsLeft`, `quotaLeft`, dan `balance` tidak boleh negatif. Pengurangannya memakai update bersyarat (lihat bawah), jadi nilai tidak pernah turun di bawah nol.
- `quantity > 0`, `star` 1–5, `score` ulasan 1–10, `weekdays` berisi 1–7.
- `arriveAt > departAt`, `checkOut > checkIn`, dan simpul asal tidak sama dengan simpul tujuan.
- Kolom rujukan `plan_items` diisi sesuai `type`: `tripId` dan `fareClass` untuk `transport`, `rateId`, `checkIn`, dan `checkOut` untuk `hotel`, `ticketId` dan `visitDate` untuk `attraction`.
- Bentuk JSON `attractions.openHours`: kunci hari `"1"`–`"7"`, nilai `{open, close}` atau `null`.

## Rumus yang memakai tabel ini

Hitungan backend (tipe penumpang, harga, jumlah kamar, ketersediaan efektif, durasi, aturan kelayakan, rating terkoreksi, skor bundle) ada di bagian "Data yang dihitung backend" di [DATA.md](./DATA.md). Semuanya hidup di `packages/core`; route dan tool tidak punya rumus sendiri.

## Penahanan dan pembayaran

**Penahanan** (`POST /api/plans/:planId/hold`), satu `prisma.$transaction`. Kalau satu langkah gagal, semuanya dibatalkan:

1. Tandai `approvals` jenis `plan` sebagai `used` dengan update bersyarat: milik user ini, `status = approved`, belum kedaluwarsa. Kalau tidak ada baris yang berubah, berhenti dengan `APPROVAL_INVALID` atau `APPROVAL_EXPIRED`. Pastikan hash `payload` cocok dengan isi rencana sekarang.
2. Pastikan penumpang lengkap dan tipenya cocok dengan `plans.adults`, `childAges`, `infants`.
3. Cocokkan harga sekarang dengan yang disetujui. Kalau beda, batalkan dengan `PRICE_CHANGED`.
4. Kurangi stok setiap item dengan update bersyarat, misalnya `update trip_fares set seatsLeft = seatsLeft - n where tripId = ? and fareClass = ? and seatsLeft >= n`. Hotel mengurangi `rate_nights` untuk semua malam, wisata mengurangi `ticket_days`. Kalau ada yang tidak berubah, batalkan dengan `NOT_AVAILABLE` beserta pengganti dari hasil pencarian.
5. Isi `plan_items.lockedSubtotal`, set `plans.heldUntil` ke jam server + 15 menit, dan ubah `plans.status` menjadi `held`.

Tahanan yang lewat dilepas tanpa cron: fungsi `releaseExpiredHolds()` dipanggil di awal pencarian, penahanan, dan pembayaran. Fungsi itu mengembalikan stok dan mengubah rencana menjadi `expired`.

**Pembayaran** (`POST /api/payments/confirm`). **Sebelum transaksi, cek PIN.** Tolak kalau `pinLockedUntil` masih berlaku. Cek PIN dengan bcrypt. Kalau salah, naikkan `pinFailedCount` (dan isi `pinLockedUntil` setelah 3 kali) di luar transaksi pembayaran, supaya hitungannya tidak ikut dibatalkan. Kalau `idempotencyKey` sudah ada di `bookings`, kembalikan pesanan yang sama tanpa memotong saldo lagi.

**Lalu satu `prisma.$transaction`:**

1. Tandai `approvals` jenis `payment` sebagai `used` dengan update bersyarat: milik user ini, `status = pending`, belum kedaluwarsa. Langkah ini yang mencegah pembayaran ganda. Pastikan hash payload-nya cocok.
2. Pastikan rencana berstatus `held` dan `heldUntil` belum lewat (`HOLD_EXPIRED`). Cocokkan jumlah yang disetujui dengan jumlah `lockedSubtotal` ditambah biaya layanan; kalau beda, batalkan dengan `PRICE_CHANGED`.
3. Kurangi `profiles.balance` dengan syarat saldonya cukup (`INSUFFICIENT_BALANCE`).
4. Buat `bookings` dan satu `booking_items` per item rencana, lengkap dengan kode pemesanan, `qrData`, dan instruksi.
5. Ubah `plans.status` menjadi `paid`.

Stok tidak berubah di langkah ini karena sudah dikurangi saat penahanan. `idempotencyKey` yang unik di `bookings` mencegah pesanan ganda.

## Yang sengaja tidak dibuat

| Dibuang | Gantinya |
| --- | --- |
| Tabel pembayaran terpisah | `bookings` memuat jumlah, kunci idempotensi, dan waktu bayar |
| Pembatalan, refund, reschedule (P2) | Aturannya tampil dari `fares` dan `rates`, tetapi tidak ada alur pembatalan |
| DP dan tagihan pelunasan (P2) | Hanya bayar penuh |
| Sewa mobil dan antar-jemput (P2) | Belum ada |
| Tabel sesi pemakaian model | Tidak dibutuhkan untuk penilaian |
| Foto atau berkas unggahan | Gambar berupa ilustrasi buatan skrip, alamatnya disimpan sebagai teks |

Kalau salah satunya nanti benar-benar dibutuhkan, tabelnya bisa ditambahkan lewat migrasi baru tanpa mengubah tabel yang sudah ada.
