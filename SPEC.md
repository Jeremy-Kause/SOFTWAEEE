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
| Kota asal dan tujuan (atau daftar kota singgah dan lama menginap untuk **beberapa kota**) | Wajib, agen bertanya |
| Tanggal pergi dan pulang (untuk beberapa kota cukup tanggal berangkat; sisanya dihitung dari lama menginap) | Wajib, agen bertanya |
| Jumlah orang (**1–6 orang**) dan usia setiap anak jika membawa anak | Wajib, agen bertanya (usia menentukan harga dan aturan tiket) |
| Budget total | Wajib, agen bertanya |
| Moda dan waktu berangkat per ruas (mis. pagi/siang/malam), serta area menginap | Tidak dibatasi |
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
| **Beberapa kota, moda berbeda** | Contoh: 2 orang, 5 Feb 2027, Jakarta → Surabaya (pesawat, transit) → Malang (kereta, 2 malam) → Denpasar (bus, 3 malam) → Surabaya (pesawat), budget Rp10.000.000. Agen menyusunnya dengan satu `create_bundle`: hotel dan tiket wisata di tiap kota menginap, jam Denpasar dalam WITA, total Rp5.180.000, lalu berhenti menunggu persetujuan |
| **Beberapa kota, tanpa wisata** | Contoh: 1 orang, 12 Jan 2027, Jogja → Jakarta (kereta pagi, 2 malam) → Surabaya (pesawat, 2 malam) → Jogja (kereta pagi), budget Rp10.000.000. **Tidak** ada tiket wisata, kedua kereta berangkat pagi, total Rp2.530.000 |
| **Ruas yang tidak menyambung** | Misalnya kereta pagi berangkat sebelum pesawatnya tiba. Agen menyebut ruasnya dan menawarkan moda lain, menginap dulu, atau tanggal lain. Moda pilihan pengguna tidak diganti tanpa bertanya |
| **Satu ruas beberapa kota dibatalkan** | Hanya transportasi itu yang diganti, di tanggal yang sama kalau ada hotel di kota sebelumnya. Kalau penggantinya tidak menyambung ke ruas berikutnya, jawabannya `NO_OPTION` dan agen menawarkan pengembalian dana |

## 3. Hubungan antar pesanan

Pada perjalanan 1 kota pulang-pergi, hotel, tiket wisata, dan transportasi pulang bergantung pada transportasi pergi. Pada perjalanan **beberapa kota**, hotel, wisata, dan transportasi berikutnya bergantung pada **transportasi yang mengantar ke kota itu** (`dependsOnItemId` berantai), sehingga pembatalan satu ruas menandai pesanan berikutnya yang ikut terdampak. Kapan pesanan dianggap terdampak, dan status apa yang dipakai, ada di [Docs/ERD.md](./Docs/ERD.md#aturan-data).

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
- Draf dan perjalanan yang sudah selesai bisa dihapus dari Perjalanan saya. Yang sudah dibayar dan belum selesai tidak bisa. Selesai berarti tanggal pulangnya sudah lewat.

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

Dua skenario tambahan di luar target itu menguji perjalanan beberapa kota: 11 (`M1`, moda berbeda tiap ruas) dan 12 (`M2`, kereta pagi tanpa wisata). Jalankan dengan `npm run eval -- --only=M1,M2`.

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

Per 2 Januari 2027, perjalanan beberapa kota, tiket wisata opsional, katalog 18 kota, dan halaman terpisah per layanan sudah ada di kode. Yang belum selaras dengan PRD:

| Bagian | Keadaan sekarang di kode | Yang seharusnya | Pemilik |
|---|---|---|---|
| Stasiun dan rute per moda (`apps/web/lib/stations.ts`) | Disalin dari `packages/db/data` ke web; test gagal kalau keduanya berbeda | `GET /api/cities` memuat stasiun tiap kota dan kota yang tersambung per moda | Backend 1, Frontend |
| Pesan sendiri untuk beberapa kota (`/search`, endpoint 8) | Hanya 1 kota pulang pergi; beberapa kota lewat agen atau formulir di halaman Buat Rencana | Pilihan sendiri juga bisa memuat beberapa kota | Frontend, Backend 1 |
| Perbaikan beberapa kota (`packages/core/src/repairs`) | Hanya transportasi yang terganggu yang diganti | Transportasi berikutnya ikut diganti kalau tidak lagi menyambung | Backend 2 |
| Detail per moda | Bagasi dan fasilitas digabung di `transports.facilities`; tata kursi kereta dan bus masih contoh di `apps/web/lib/transport-details.ts` | Kolom sendiri untuk tata kursi | Backend 1, Frontend |
