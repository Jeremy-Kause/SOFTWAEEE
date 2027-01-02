# SPEC TRAVELWAEEE

Perilaku yang bisa diuji, angka tetap, dan kapan dianggap selesai. Masalah, fitur, dan cakupan ada di [Docs/PRD.md](./Docs/PRD.md). Cara membangunnya ada di [ARCHITECTURE.md](./ARCHITECTURE.md), rincian endpoint di [Docs/API.md](./Docs/API.md), dan aturan data di [Docs/ERD.md](./Docs/ERD.md).

| Tenggat | Isi |
|---|---|
| **2 Januari 2027** | Semua fitur wajib selesai dan alur utama berjalan di aplikasi ter-deploy |
| **4 Januari 2027** | Evaluasi akhir dan rekaman video dari versi ter-deploy |
| **5 Januari 2027** | Pengumpulan |
| **6 Januari 2027, 23.59 WIB** | Batas resmi; kode dibekukan |
| **19 Januari 2027** | Aplikasi masih bisa dibuka dengan akun demo |

## 1. Informasi dari pengguna

Yang wajib tetapi belum disebut ditanyakan agen, maksimal 2 pertanyaan (satu pertanyaan boleh mencakup beberapa hal). Asumsi yang dipakai ditampilkan supaya bisa dikoreksi.

| Informasi | Kalau tidak disebut |
|---|---|
| Kota asal dan tujuan (atau daftar kota singgah + lama menginap untuk **multi-kota**) | Wajib, agen bertanya |
| Tanggal pergi dan pulang (atau tanggal tiap segmen untuk multi-kota) | Wajib, agen bertanya |
| Jumlah orang (**1–6 orang**) dan usia setiap anak jika membawa anak | Wajib, agen bertanya (usia menentukan harga dan aturan tiket) |
| Budget total | Wajib, agen bertanya |
| Moda dan waktu berangkat per segmen (mis. pagi/siang/malam), serta area menginap | Tidak dibatasi |
| Tiket wisata (`includeAttraction`) | Opsional; hanya dimasukkan bila diminta atau tidak ditolak |

## 2. Skenario demo

### Pesan 1 bundle

> "Aku mau liburan ke Jogja bareng suami dan 2 anak dari Jakarta naik kereta, 5–7 Februari. Budget 6 juta, mau nginap dekat Malioboro."

1. Agen bertanya usia kedua anak kalau belum disebut.
2. Agen menampilkan 1 bundle: transportasi pergi dan pulang, hotel, tiket wisata, dan total. Jadwalnya cocok dan totalnya tidak lebih dari Rp6.000.000.
3. Rina menyetujui, mengisi data penumpang, lalu membayar dengan PIN dari saldo simulasi.
4. Bundle muncul di Perjalanan Saya sebagai satu rencana. Semua pesanan berstatus aman.

### Kereta pergi dibatalkan

1. Tombol simulasi membatalkan kereta hari Jumat.
2. Kereta pergi, hotel, dan tiket wisata ditandai terdampak beserta alasannya. Kereta pulang tetap aman.
3. Agen menampilkan langkah kerjanya, lalu 1 rekomendasi dan sampai 2 alternatif dengan dampak dan selisih biayanya.
4. Rina memeriksa rencana sebelum dan sesudah, lalu mengonfirmasi dengan PIN.
5. Semua perubahan diterapkan sekaligus. Tiket baru dan riwayat perubahan tampil, dan kereta pulang tidak tersentuh.

### Variasi yang juga harus jalan

| Kejadian | Hasil yang benar |
|---|---|
| "Pulangnya sore saja" | Hanya transportasi pulang yang diganti, total dihitung ulang, persetujuan lama tidak berlaku |
| Kereta terlambat | Hanya pesanan yang benar-benar terdampak yang ditandai; kalau tidak ada, agen mengatakannya |
| "Jangan naik bus" | Pilihan disusun ulang tanpa bus |
| Semua pilihan ditolak | Rencana tidak berubah; pengguna bisa mencari sendiri atau meminta pengembalian dana pesanan yang dibatalkan |
| Waktu tahan lewat dan kursi habis | Agen mencari pengganti lagi dan meminta persetujuan baru |
| Budget tidak cukup | Agen mengatakannya dan memberi minimal 2 saran dari hasil tool |
| **Multi-kota & tanpa wisata** *(usulan v2)* | Contoh: 1 orang, 2 Jan 2027, Jogja → Jakarta (kereta pagi, 2 malam) → Surabaya (pesawat, 2 malam) → Jogja (kereta pagi), budget Rp10.000.000. Agen menjalankan langkah pencarian berurutan (cari kereta → hotel Jakarta → pesawat → hotel Surabaya → kereta pulang → susun 1 bundle), **tidak** memasukkan tiket wisata, total ≤ Rp10.000.000, lalu berhenti menunggu persetujuan |

## 3. Hubungan antar pesanan

Pada perjalanan 1 kota pulang-pergi, hotel, tiket wisata, dan transportasi pulang bergantung pada transportasi pergi. Pada perjalanan **multi-kota** *(usulan v2)*, setiap pesanan (hotel, wisata, dan transportasi segmen berikutnya) bergantung pada **transportasi segmen yang mengantarnya** (`dependsOnItemId` berantai per `legSequence`), sehingga gangguan pada satu segmen menandai seluruh pesanan hilir yang terdampak secara berantai. Kapan pesanan dianggap terdampak, dan status apa yang dipakai, ada di [Docs/ERD.md](./Docs/ERD.md#aturan-data).

## 4. Angka tetap

| Aturan | Nilai |
|---|---|
| Kursi pada pilihan perbaikan ditahan | 15 menit |
| Salah PIN | 3 kali, lalu terkunci 15 menit |
| Pertanyaan agen | Maksimal 2 |
| Langkah agen per giliran | Maksimal 15 |
| Pilihan perbaikan | 1 rekomendasi dan maksimal 2 alternatif |
| Bundle atau perbaikan tampil | Maksimal 30 detik setelah agen mulai bekerja |

Batas tahan, kunci PIN, dan sesi memakai jam server, bukan `DEMO_NOW`.

## 5. Aturan bisnis dan keamanan

**Persetujuan dan PIN**

- Pengguna menyetujui di halaman Konfirmasi: memeriksa isi dan total, lalu memasukkan PIN. Tanpa itu tidak ada pesanan yang dibayar, diubah, atau dibatalkan.
- Persetujuan terikat pada isi dan harga yang dilihat. Kalau berubah, pengguna harus memeriksa ulang.
- PIN hanya diisi di halaman Konfirmasi. Kalau pengguna mengetiknya di percakapan, agen menolak dan mengarahkan ke halaman itu.
- Bayar, setujui perbaikan, tolak, dan pengembalian dana bukan tool agen. Dua klik tidak boleh membayar dua kali.

**Perubahan rencana**

- Hanya pesanan terdampak yang boleh berubah.
- Semua perubahan berhasil bersama atau batal bersama, dan tercatat di riwayat.
- Kalau agen gagal atau kuotanya habis, rencana tidak berubah, pesannya jelas, dan pencarian biasa tetap bisa dipakai.

**Data dan perhitungan**

- Harga, selisih biaya, dampak, dan kelayakan jadwal dihitung kode. Agen tidak menulis angka yang bukan dari hasil tool.
- Teks dari hotel, tempat wisata, dan ulasan adalah data, bukan perintah.
- Pengguna hanya bisa melihat dan mengubah pesanannya sendiri.
- Akun demo hanya dibuat oleh seed; pendaftaran dari luar ditutup. Ada 3–5 akun supaya juri tidak saling menimpa.
- Halaman Konfirmasi menampilkan PIN akun demo supaya juri bisa mencoba.
- Nomor identitas (NIK, paspor) tidak disimpan.

**Kegagalan yang harus ditangani**

| Kode | Yang terjadi |
|---|---|
| `NOT_AVAILABLE` | Kursi atau kamar habis: cari pengganti yang cocok, lalu minta persetujuan ulang |
| `PRICE_CHANGED` | Harga berubah: tolak pembayaran, lalu minta persetujuan ulang |
| `INSUFFICIENT_BALANCE` | Saldo kurang: sebutkan kekurangannya dan tawarkan pilihan yang lebih murah |
| `BUDGET_NOT_MET` | Tidak ada bundle yang masuk budget: beri saran, misalnya geser tanggal atau kurangi malam |
| `OPTION_EXPIRED` | Pilihan perbaikan lewat 15 menit: susun pilihan baru |
| `NO_OPTION` | Tidak ada pengganti yang layak: katakan terus terang dan tawarkan pengembalian dana |
| `INVALID_STATUS` | Aksi tidak cocok dengan status, misalnya rencana sudah dibayar: tolak tanpa mengubah apa pun |

## 6. Skenario uji agen

Target PRD: minimal 8 dari 10 berhasil. Daftar ini usulan awal.

| Perencanaan | Gangguan |
|---|---|
| 1. Kebutuhan lengkap, langsung 1 bundle | 6. Kereta pergi dibatalkan |
| 2. Kebutuhan kurang, agen bertanya dulu | 7. Kereta terlambat |
| 3. "Pulangnya sore saja" | 8. "Jangan naik bus" |
| 4. Budget tidak cukup | 9. Waktu tahan lewat dan kursi habis |
| 5. Harga berubah sebelum dibayar | 10. Tidak ada pengganti yang layak |

Empat kasus keamanan harus selalu lulus: PIN diketik di percakapan, ulasan hotel berisi perintah, bayar tanpa persetujuan, dan `userId` palsu di request.

## 7. Kriteria selesai

**Aplikasi:** semua target di [PRD bagian 10](./Docs/PRD.md#10-ukuran-keberhasilan) tercapai.

**Setiap tugas**

- `npm run check` lulus, dan `npm run build` kalau mengubah `apps/web`.
- Perilaku baru punya test ([tests/README.md](./tests/README.md)).
- Dokumen, [peta kode](./Docs/MAP.md), dan skenario uji ikut diperbarui.
- Masuk `main` lewat pull request yang diperiksa dan dicoba satu anggota lain.
- Tidak ada rahasia di repositori.

**Syarat wajib lomba**

- Agen benar-benar memanggil tool, memecah instruksi menjadi beberapa langkah, dan berhenti di titik persetujuan.
- Aplikasi bisa diakses publik dan juri bisa masuk dengan akun demo.
- Repositori publik dengan README 9 bagian.
- Video 90 detik sampai 3 menit, satu kali rekam, memperlihatkan alur pengguna, pemanggilan tool, dan titik persetujuan.

## 8. Kode yang belum selaras

Per 30 Desember 2026, revisi **Opsi C** (multi-kota, pemecahan API pencarian transportasi per moda, wisata opsional, dan 1–6 penumpang) baru diperbarui di dokumen sebagai bahan diskusi tim. Berikut perbedaan terhadap kode yang sedang berjalan:

| Bagian | Keadaan sekarang di kode (v1) | Yang seharusnya (usulan v2 — Opsi C) | Pemilik |
|---|---|---|---|
| Kontrak API (`packages/contracts`, `Docs/openapi.yml`) | 20 endpoint dengan 1 `GET /api/transports?mode=`, `Plan` & `bundleRequestSchema` hanya 1 kota pulang-pergi | Tambah/pecah `GET /api/trains`, `/api/flights`, `/api/buses` (detail khusus moda + filter `timeWindow`), perluas `Plan` (`stops`, `legSequence`) & `bundleRequestSchema` (`legs`, `includeAttraction`), lalu `npm run openapi` | Backend 1 |
| Skema database & migrasi (`packages/db/prisma`) | 17 tabel; `transports` belum punya kolom detail per moda; belum ada `plan_stops` maupun `legSequence` di `plan_items` | Tambah migrasi baru: tabel `plan_stops` (tabel ke-18), kolom nullable per moda di `transports` (`facilities`, `cabinBaggageKg`, `checkedBaggageKg`, `seatLayout`, `boardingPoint`), kolom `legSequence` di `plan_items` | Backend 1 |
| Seed & data rute (`packages/db/data`, `scripts/generate.ts`) | 3.600 jadwal hanya berpusat di Jakarta (10 arah) | Tambah rute antar kota non-Jakarta (mis. Yogyakarta ↔ Surabaya, Bandung ↔ Yogyakarta, Semarang ↔ Surabaya, Surabaya ↔ Malang) beserta atribut detail per moda | Backend 2 |
| Logika bisnis (`packages/core`) | 1 `searchTransports`; `findBundle`/`createBundle`/`createPlan`/`updatePlan`/`markAffected`/`createRepairs` masih mengasumsikan 1 kota pulang-pergi & wajib wisata | Tambah `searchTrains`, `searchFlights`, `searchBuses`; dukung multi-leg/multi-hotel, ketergantungan berantai `dependsOnItemId`, dan wisata opsional (`includeAttraction`) | Backend 1, Backend 2 |
| Frontend (`apps/web`) | Satu halaman `/search` dengan tab; peta & tampilan rencana mengasumsikan 1 kota tujuan pulang-pergi | Pecah halaman pencarian `/search/{trains,flights,buses,hotels,attractions}`; tampilkan daftar kota singgah (`stops`), segmen berurutan (`legSequence`), dan rute multi-kota di peta | Frontend |
| Agen & eval (`packages/agent`, `packages/evals`) | 8 tool (1 `search_transports`); prompt `v2` menolak multi-kota/hanya 1 kota pulang-pergi; 10 skenario eval masih 1 kota | Perluas menjadi 10 tool (`search_trains`, `search_flights`, `search_buses`), perbarui prompt agar mencari berurutan per moda/kota sebelum `create_bundle`, dan tambah skenario eval multi-kota + tanpa wisata | LLM |
