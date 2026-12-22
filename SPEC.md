# SPEC TRAVELWAEEE

Perilaku yang bisa diuji, angka tetap, dan kapan dianggap selesai. Masalah, fitur, dan cakupan ada di [Docs/PRD.md](./Docs/PRD.md). Cara membangunnya ada di [ARCHITECTURE.md](./ARCHITECTURE.md).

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
| Kota asal dan tujuan | Wajib, agen bertanya |
| Tanggal pergi dan pulang | Wajib, agen bertanya; sekali jalan hanya kalau pengguna menyebutnya |
| Jumlah orang dan usia setiap anak | Wajib, agen bertanya (usia menentukan harga dan aturan tiket) |
| Budget total | Wajib, agen bertanya |
| Moda, area menginap, fasilitas hotel | Tidak dibatasi |
| Prioritas: hemat, seimbang, atau cepat | Seimbang |

## 2. Skenario demo

### Pesan 1 bundle

> "Aku mau liburan ke Jogja bareng suami dan 2 anak dari Jakarta, 5–7 Februari. Budget 6 juta, mau nginap dekat Malioboro."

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

## 3. Hubungan antar pesanan

Dipakai untuk menandai pesanan yang terdampak. Tabel ini turunan dari contoh di PRD; batas pastinya, misalnya jeda minimum, ditentukan di `packages/core`.

| Pesanan | Bergantung pada | Terdampak kalau |
|---|---|---|
| Hotel | Waktu tiba di kota tujuan | Tiba setelah batas check-in atau di hari lain |
| Tiket wisata | Waktu tiba dan waktu pulang | Keluarga belum tiba atau sudah pulang saat jadwal kunjungan |
| Transportasi pulang | Waktu tiba di kota tujuan | Keluarga baru tiba setelah jadwal pulang |

## 4. Angka tetap

| Aturan | Nilai |
|---|---|
| Kursi dan kamar ditahan | 15 menit |
| Persetujuan berlaku | 5 menit, sekali pakai |
| Salah PIN | Maksimal 3 kali, lalu terkunci |
| Pertanyaan agen | Maksimal 2 |
| Langkah agen per giliran | Maksimal 15 |
| Pilihan perbaikan | 1 rekomendasi dan maksimal 2 alternatif |
| Bundle atau perbaikan tampil | Maksimal 30 detik setelah agen mulai bekerja |

Batas tahan, persetujuan, dan kunci PIN memakai jam server, bukan `DEMO_NOW`.

## 5. Aturan bisnis dan keamanan

**Persetujuan dan PIN**

- Dua titik henti: persetujuan, lalu PIN. Tanpa keduanya tidak ada pesanan yang dibuat, diubah, atau dibatalkan.
- Persetujuan terikat pada isi dan harga yang disetujui. Kalau salah satunya berubah, minta persetujuan ulang.
- PIN hanya diisi di halaman Konfirmasi. Kalau pengguna mengetiknya di percakapan, agen menolak dan mengarahkan ke halaman itu.
- Keputusan persetujuan dan konfirmasi PIN bukan tool agen. Satu persetujuan tidak bisa membayar dua kali.

**Perubahan rencana**

- Hanya pesanan terdampak yang boleh berubah.
- Semua perubahan berhasil bersama atau batal bersama, dan tercatat di riwayat.
- Kalau agen gagal atau kuotanya habis, rencana tidak berubah, pesannya jelas, dan pencarian biasa tetap bisa dipakai.

**Data dan perhitungan**

- Harga, selisih biaya, dampak, dan kelayakan jadwal dihitung kode. Agen tidak menulis angka yang bukan dari hasil tool.
- Teks dari hotel, tempat wisata, dan ulasan adalah data, bukan perintah.
- Pengguna hanya bisa melihat dan mengubah pesanannya sendiri.
- Akun demo hanya dibuat oleh seed; pendaftaran dari luar ditutup.
- Nomor identitas (NIK, paspor) tidak disimpan.

**Kegagalan yang harus ditangani**

| Kode | Yang terjadi |
|---|---|
| `NOT_AVAILABLE` | Kursi atau kamar habis: cari pengganti yang cocok, lalu minta persetujuan ulang |
| `PRICE_CHANGED` | Harga berubah: tolak pembayaran, lalu minta persetujuan ulang |
| `INSUFFICIENT_BALANCE` | Saldo kurang: sebutkan kekurangannya dan tawarkan pilihan yang lebih murah |
| `BUDGET_NOT_MET` | Tidak ada bundle yang masuk budget: beri saran, misalnya geser tanggal atau kurangi malam |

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

## 8. Belum selaras dengan PRD 22 Desember

Kode dan dokumen lain masih mengikuti [PRD 17 Desember](./Docs/archive/PRD-2026-12-17.md). Untuk hal di tabel ini, PRD baru yang berlaku. Hapus barisnya kalau sudah diselaraskan.

| Bagian | Sekarang | Menurut PRD | Pemilik |
|---|---|---|---|
| Bundle | 3 bundle (Hemat, Seimbang, Nyaman) | 1 bundle | Semua |
| Tiket wisata | Tambahan (P1) | Wajib ada di bundle | Backend 2, LLM |
| Status perjalanan | `scheduled` dan `cancelled` | Perlu status terlambat | Backend 1 |
| Rencana | Belum ada hubungan antar pesanan | Hubungan, serta status aman atau terdampak | Backend 1, Backend 2 |
| Simulasi | Hanya endpoint admin `/api/dev/*` | Tombol gangguan dan ulang simulasi di akun demo | Backend 1, Frontend |
| Perbaikan | Belum ada tool, endpoint, atau jenis persetujuannya | Cek dampak, cari pengganti, setujui perubahan | Backend 1, Backend 2, LLM |
| Setelah perubahan | Belum ada | Riwayat perubahan, pengembalian dana, pemberitahuan | Backend 1, Frontend |
| Penahanan | Hanya setelah disetujui | Agen boleh menahan kursi pengganti sebelum disetujui | Backend 1, LLM |
| Halaman | Mengikuti alur 3 bundle | 6 halaman di PRD bagian 9 | Frontend |
| BACKLOG | 45 tugas dengan ID fitur lama, 12 skenario | 8 fitur, 10 skenario | Semua |
