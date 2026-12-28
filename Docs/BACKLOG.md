# Backlog TRAVELWAEEE (Tim SOFTWAEEE)

Rencana kerja 23 Desember 2026 sampai 4 Januari 2027, mengikuti [PRD 22 Desember](./PRD.md). Rincian tiap tugas ada di issue-nya; status terbaru ada di [project board](https://github.com/users/Jeremy-Kause/projects/4).

**Target tim: semua pekerjaan selesai 4 Januari 2027.** Tanggal 5 dan 6 Januari (batas resmi 23.59 WIB) hanya cadangan.

## Keadaan 24 Desember

Yang sudah ada: kerangka monorepo, skema database dan seed, login di sisi server, kontrak 20 endpoint yang disetujui tim, endpoint akun dan pencarian (1–6), modul `core` untuk harga dan pencarian, kerangka agen dengan 8 tool dan contoh stream, CI, dan deploy pertama di Vercel.

Yang belum ada: 14 dari 20 endpoint, modul `core` lainnya (bundle, rencana, pembayaran, penjaga, perbaikan, demo), percakapan agen (`/api/chat` dan prompt), dan 6 halaman. Empat tool rencana masih menunggu fungsi `core`. Jadi sebagian besar fitur dibangun dalam 11 hari, dan urutannya menentukan.

**Jalur yang tidak boleh terlambat** adalah satu alur penuh yang diminta PRD bagian 8:

```mermaid
flowchart LR
    A[Kontrak disetujui<br/>24 Des] --> B[Pencarian<br/>26 Des]
    B --> C[Susun 1 bundle<br/>28 Des]
    C --> D[Bayar dengan PIN<br/>29 Des]
    D --> E[Gangguan dan pilihan<br/>30 Des]
    E --> F[Setujui perbaikan<br/>31 Des]
    F --> G[Uji 5 kali di deploy<br/>2 Jan]
    G --> H[Video dan dokumen<br/>4 Jan]
```

## Tim

| Peran | Nama | Akun GitHub | Tugas | Tanggung jawab |
|---|---|---|---|---|
| Frontend | Arya Putra Pratama (Chen) | `chenn19I` | 10 | Semua halaman dan video |
| Backend 1 | Delvin Laurens | `DelvinLaurens` | 10 | Endpoint, rencana, pembayaran, demo, deploy, README |
| Backend 2 | Felix Benedicctus Setiawan | `CrowZF01` | 9 | Data, pencarian, bundle, penjaga, perbaikan, poster |
| LLM | Jeremy Zadrimman Kause | `Jeremy-Kause` | 10 | Agen, prompt, evaluasi, naskah, proposal |

Dua tugas lain dikerjakan bersama: [T4-06](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/80) dan [T5-08](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/95). Totalnya 41 tugas.

## Tonggak

| Tonggak | Hasil yang harus bisa ditunjukkan |
|---|---|
| [T1 (26 Des): Fondasi dan pencarian](https://github.com/Jeremy-Kause/SOFTWAEEE/milestone/5) | Aplikasi terbuka di URL publik, akun demo bisa masuk, pencarian menjawab dari database, dan 8 tool agen lulus test dengan model tiruan. |
| [T2 (29 Des): Pesan 1 bundle sampai lunas](https://github.com/Jeremy-Kause/SOFTWAEEE/milestone/6) | Rina menulis satu kalimat, menerima 1 bundle yang masuk budget, lalu membayar dengan PIN. |
| [T3 (31 Des): Gangguan dan perbaikan](https://github.com/Jeremy-Kause/SOFTWAEEE/milestone/7) | Kereta dibatalkan, pesanan terdampak ditandai, agen menyusun perbaikan, dan rencana berubah setelah disetujui dengan PIN. |
| [T4 (2 Jan): Semua fitur wajib di aplikasi ter-deploy](https://github.com/Jeremy-Kause/SOFTWAEEE/milestone/8) | Delapan fitur PRD jalan di URL publik, dan alur utama berhasil 5 kali berturut-turut. |
| [T5 (4 Jan): Evaluasi akhir, video, dan dokumen lomba](https://github.com/Jeremy-Kause/SOFTWAEEE/milestone/9) | Evaluasi akhir, video, proposal, poster, dan README selesai; semua siap dikumpulkan. |

## Jadwal per orang

Tanggal adalah batas selesai (sudah masuk `main`), bukan tanggal mulai. Tidak ada batas selesai pada 25 Desember dan 1 Januari.

| Tanggal | Chen (Frontend) | Delvin (Backend 1) | Felix (Backend 2) | Jeremy (LLM) |
|---|---|---|---|---|
| Kam, 24 Des | [T1-04](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/53) Wireframe 6 halaman dan sistem desain | [T1-01](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/51) Deploy pertama ke Vercel dan Neon<br/>[T1-02](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/52) Sepakati kontrak API dan ERD bersama tim | [T1-05](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/58) core: harga penumpang dan pencarian transportasi | – |
| Sab, 26 Des | [T1-07](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/60) Layout, halaman Masuk, dan saldo | [T1-03](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/57) Endpoint akun dan pencarian (2–6) | [T1-06](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/59) core: pencarian hotel dan tempat wisata | [T1-08](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/62) Kerangka agen: 8 tool, batas 15 langkah, dan contoh stream |
| Min, 27 Des | – | – | [T2-01](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/63) core: aturan jadwal cocok | [T2-06](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/67) Percakapan agen: POST /api/chat dan riwayatnya (17–18) |
| Sen, 28 Des | [T2-09](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/70) Halaman Buat Rencana | [T2-04](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/66) core dan endpoint rencana (7–11) | [T2-02](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/64) core: susun 1 bundle termurah yang masuk budget | – |
| Sel, 29 Des | [T2-10](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/77) Halaman Konfirmasi: data penumpang dan PIN | [T2-05](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/74) Bayar bundle dengan PIN (endpoint 12) | [T2-03](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/65) core: saran saat budget tidak cukup<br/>[T3-01](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/98) core: tandai pesanan terdampak | [T2-07](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/68) Agen menyusun dan mengubah bundle<br/>[T2-08](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/69) Tulis 10 skenario uji agen dan kunci jawabannya |
| Rab, 30 Des | [T3-07](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/78) Halaman Perjalanan Saya | [T3-03](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/99) Simulasi gangguan dan ulang demo (19–20) | [T3-02](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/75) core: susun pilihan perbaikan | – |
| Kam, 31 Des | [T3-08](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/101) Halaman Perbaikan<br/>[T3-09](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/102) Konfirmasi perubahan: sebelum dan sesudah | [T3-04](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/72) Endpoint pilihan perbaikan dan persetujuannya (13–14)<br/>[T3-05](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/100) Tolak pilihan dan pengembalian dana (15–16) | – | [T3-06](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/76) Agen menyusun dan menjelaskan perbaikan |
| Sab, 2 Jan | [T4-02](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/61) Halaman Cari dan Pesan<br/>[T4-03](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/81) Rapikan tampilan: memuat, kosong, dan gagal<br/>[T4-06](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/80) Uji alur utama 5 kali berturut-turut di aplikasi ter-deploy | [T4-01](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/79) Deploy stabil untuk demo dan penjurian<br/>[T4-06](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/80) Uji alur utama 5 kali berturut-turut di aplikasi ter-deploy | [T4-06](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/80) Uji alur utama 5 kali berturut-turut di aplikasi ter-deploy | [T4-04](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/82) Jalankan evaluasi agen dan perbaiki prompt<br/>[T4-05](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/83) Bundle dan perbaikan tampil maksimal 30 detik<br/>[T4-06](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/80) Uji alur utama 5 kali berturut-turut di aplikasi ter-deploy |
| Min, 3 Jan | – | [T5-04](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/94) README 9 bagian | [T5-03](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/103) Uji 5 orang: cara manual dan TRAVELWAEEE | [T5-01](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/89) Naskah video demo<br/>[T5-02](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/90) Evaluasi akhir di aplikasi ter-deploy |
| Sen, 4 Jan | [T5-05](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/91) Latihan dan rekam video demo<br/>[T5-08](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/95) Cek silang akhir, bekukan kode, dan siapkan pengumpulan | [T5-08](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/95) Cek silang akhir, bekukan kode, dan siapkan pengumpulan | [T5-07](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/92) Poster digital<br/>[T5-08](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/95) Cek silang akhir, bekukan kode, dan siapkan pengumpulan | [T5-06](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/93) Proposal teknis<br/>[T5-08](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/95) Cek silang akhir, bekukan kode, dan siapkan pengumpulan |

## Serah terima

Kalau salah satunya terlambat, kabari hari itu juga. Penerimanya lanjut dengan data tiruan yang bentuknya mengikuti `packages/contracts`.

| # | Tanggal | Dari | Untuk | Yang diserahkan | Tugas |
|---|---|---|---|---|---|
| H1 | 24 Des | Delvin (BE1) | Semua | URL deploy dan akses Neon | [T1-01](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/51) |
| H2 | 24 Des | Delvin (BE1) | Semua | Kontrak API dan aturan jadwal yang disetujui | [T1-02](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/52) |
| H3 | 24 Des | Felix (BE2) | BE1, LLM | Fungsi pencarian transportasi dan harga | [T1-05](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/58) |
| H4 | 26 Des | Jeremy (LLM) | FE | Contoh rekaman stream percakapan | [T1-08](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/62) |
| H5 | 28 Des | Felix (BE2) | BE1, LLM | Fungsi penyusun bundle | [T2-02](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/64) |
| H6 | 28 Des | Delvin (BE1) | FE, LLM | Endpoint dan fungsi rencana | [T2-04](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/66) |
| H7 | 30 Des | Felix (BE2) | BE1, LLM | Fungsi penyusun perbaikan | [T3-02](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/75) |
| H8 | 2 Jan | Delvin (BE1) | Semua | URL deploy dan akun demo yang stabil | [T4-01](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/79) |
| H9 | 3 Jan | Jeremy (LLM) | FE | Naskah video final | [T5-01](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/89) |

## Tugas

### T1 (26 Des): Fondasi dan pencarian

| Tugas | Judul | Penanggung jawab | Dibantu | Target | Menunggu |
|---|---|---|---|---|---|
| [T1-01](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/51) | Deploy pertama ke Vercel dan Neon | Delvin (BE1) | – | 24 Des | – |
| [T1-02](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/52) | Sepakati kontrak API dan ERD bersama tim | Delvin (BE1) | Chen, Felix, Jeremy | 24 Des | – |
| [T1-03](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/57) | Endpoint akun dan pencarian (2–6) | Delvin (BE1) | – | 26 Des | T1-02, T1-05, T1-06 |
| [T1-04](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/53) | Wireframe 6 halaman dan sistem desain | Chen (FE) | – | 24 Des | – |
| [T1-05](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/58) | core: harga penumpang dan pencarian transportasi | Felix (BE2) | – | 24 Des | – |
| [T1-06](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/59) | core: pencarian hotel dan tempat wisata | Felix (BE2) | – | 26 Des | T1-05 |
| [T1-07](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/60) | Layout, halaman Masuk, dan saldo | Chen (FE) | – | 26 Des | T1-04, T1-03 |
| [T1-08](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/62) | Kerangka agen: 8 tool, batas 15 langkah, dan contoh stream | Jeremy (LLM) | – | 26 Des | T1-02, T1-05 |

### T2 (29 Des): Pesan 1 bundle sampai lunas

| Tugas | Judul | Penanggung jawab | Dibantu | Target | Menunggu |
|---|---|---|---|---|---|
| [T2-01](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/63) | core: aturan jadwal cocok | Felix (BE2) | – | 27 Des | T1-02, T1-06 |
| [T2-02](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/64) | core: susun 1 bundle termurah yang masuk budget | Felix (BE2) | – | 28 Des | T2-01 |
| [T2-03](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/65) | core: saran saat budget tidak cukup | Felix (BE2) | – | 29 Des | T2-02 |
| [T2-04](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/66) | core dan endpoint rencana (7–11) | Delvin (BE1) | – | 28 Des | T1-03, T2-01, T2-02 |
| [T2-05](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/74) | Bayar bundle dengan PIN (endpoint 12) | Delvin (BE1) | – | 29 Des | T2-04 |
| [T2-06](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/67) | Percakapan agen: POST /api/chat dan riwayatnya (17–18) | Jeremy (LLM) | Delvin | 27 Des | T1-08 |
| [T2-07](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/68) | Agen menyusun dan mengubah bundle | Jeremy (LLM) | – | 29 Des | T2-02, T2-04, T2-06 |
| [T2-08](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/69) | Tulis 10 skenario uji agen dan kunci jawabannya | Jeremy (LLM) | Felix | 29 Des | T1-06 |
| [T2-09](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/70) | Halaman Buat Rencana | Chen (FE) | – | 28 Des | T1-07, T1-08, T2-06 |
| [T2-10](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/77) | Halaman Konfirmasi: data penumpang dan PIN | Chen (FE) | – | 29 Des | T2-05, T2-09 |

### T3 (31 Des): Gangguan dan perbaikan

| Tugas | Judul | Penanggung jawab | Dibantu | Target | Menunggu |
|---|---|---|---|---|---|
| [T3-01](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/98) | core: tandai pesanan terdampak | Felix (BE2) | – | 29 Des | T1-02 |
| [T3-02](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/75) | core: susun pilihan perbaikan | Felix (BE2) | – | 30 Des | T2-01, T3-01 |
| [T3-03](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/99) | Simulasi gangguan dan ulang demo (19–20) | Delvin (BE1) | – | 30 Des | T2-04, T3-01 |
| [T3-04](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/72) | Endpoint pilihan perbaikan dan persetujuannya (13–14) | Delvin (BE1) | – | 31 Des | T2-05, T3-02 |
| [T3-05](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/100) | Tolak pilihan dan pengembalian dana (15–16) | Delvin (BE1) | – | 31 Des | T2-05, T3-03 |
| [T3-06](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/76) | Agen menyusun dan menjelaskan perbaikan | Jeremy (LLM) | – | 31 Des | T2-07, T3-02 |
| [T3-07](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/78) | Halaman Perjalanan Saya | Chen (FE) | – | 30 Des | T2-04, T2-09, T3-03 |
| [T3-08](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/101) | Halaman Perbaikan | Chen (FE) | – | 31 Des | T3-04, T3-05, T3-06, T3-07 |
| [T3-09](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/102) | Konfirmasi perubahan: sebelum dan sesudah | Chen (FE) | – | 31 Des | T2-10, T3-04, T3-05 |

### T4 (2 Jan): Semua fitur wajib di aplikasi ter-deploy

| Tugas | Judul | Penanggung jawab | Dibantu | Target | Menunggu |
|---|---|---|---|---|---|
| [T4-01](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/79) | Deploy stabil untuk demo dan penjurian | Delvin (BE1) | – | 2 Jan | T1-01, T3-03, T3-04, T3-05 |
| [T4-02](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/61) | Halaman Cari dan Pesan | Chen (FE) | Felix | 2 Jan | T1-03, T2-04, T2-10, T3-04 |
| [T4-03](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/81) | Rapikan tampilan: memuat, kosong, dan gagal | Chen (FE) | – | 2 Jan | T3-08, T3-09 |
| [T4-04](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/82) | Jalankan evaluasi agen dan perbaiki prompt | Jeremy (LLM) | Felix | 2 Jan | T2-08, T3-06 |
| [T4-05](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/83) | Bundle dan perbaikan tampil maksimal 30 detik | Jeremy (LLM) | Felix | 2 Jan | T4-01, T3-06 |
| [T4-06](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/80) | Uji alur utama 5 kali berturut-turut di aplikasi ter-deploy | Semua | – | 2 Jan | T4-01, T4-02, T4-03 |

### T5 (4 Jan): Evaluasi akhir, video, dan dokumen lomba

| Tugas | Judul | Penanggung jawab | Dibantu | Target | Menunggu |
|---|---|---|---|---|---|
| [T5-01](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/89) | Naskah video demo | Jeremy (LLM) | – | 3 Jan | T4-06 |
| [T5-02](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/90) | Evaluasi akhir di aplikasi ter-deploy | Jeremy (LLM) | Delvin, Felix | 3 Jan | T4-04, T4-05, T4-06 |
| [T5-03](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/103) | Uji 5 orang: cara manual dan TRAVELWAEEE | Felix (BE2) | Chen | 3 Jan | T4-06 |
| [T5-04](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/94) | README 9 bagian | Delvin (BE1) | Chen, Felix, Jeremy | 3 Jan | T4-06 |
| [T5-05](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/91) | Latihan dan rekam video demo | Chen (FE) | Jeremy | 4 Jan | T5-01 |
| [T5-06](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/93) | Proposal teknis | Jeremy (LLM) | Delvin, Felix, Chen | 4 Jan | T5-02, T5-03 |
| [T5-07](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/92) | Poster digital (P1) | Felix (BE2) | Chen, Jeremy | 4 Jan | T1-04, T5-02 |
| [T5-08](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/95) | Cek silang akhir, bekukan kode, dan siapkan pengumpulan | Semua | – | 4 Jan | T5-02, T5-04, T5-05, T5-06, T5-07 |

## Yang sudah diputuskan

Dibahas di [T1-02](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/52), 24 Desember.

1. **Demo memakai kereta.** Kalimat Rina menyebut "naik kereta", jadi bundle-nya Rp4.700.000. Tanpa itu, aturan 12 di ERD.md memilih bus pulang-pergi (Rp4.300.000).
2. **Batas "jadwal cocok"** tertulis di ERD.md aturan 15. Transportasi pulang boleh berangkat sebelum jam check-out.

## Risiko

| Risiko | Tindakan |
|---|---|
| Frontend mengerjakan 4 halaman pada 28–31 Desember | Komponen `Plan` dan percakapan dipakai ulang di semua halaman. Kalau tertinggal per 30 Desember, Felix membantu halaman Cari dan Pesan lebih awal |
| Kuota gratis Gemini habis saat evaluasi | Test memakai model tiruan, tiap anggota memakai project sendiri, dan demo punya API key cadangan |
| Masalah baru terlihat setelah deploy | Deploy dilakukan sejak 24 Desember, dan setiap merge langsung dicoba di URL publik |
| Dokumen lomba menumpuk 3–4 Januari | Kerangka proposal selesai 31 Desember; poster dikerjakan Felix, bukan Frontend |

**Kalau per 31 Desember alur utama belum utuh,** kerjakan alur utama dulu dengan urutan pengorbanan ini: poster disederhanakan, alternatif perbaikan cukup 1, lalu data demo cukup rute Jakarta–Yogyakarta. Delapan fitur PRD, titik persetujuan, dan PIN tidak dikorbankan.

## Tidak dijadwalkan

Tiga hal "kalau sempat" di PRD bagian 8 (beberapa bundle sekaligus, gangguan dari hotel, saran wisata pengganti) tidak punya issue. Buat issue baru hanya setelah [T4-06](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/80) lulus.

## Cara memakai board

- **Status:** `Backlog` (belum waktunya), `Todo` (boleh dimulai), `In Progress`, `In Review` (ada pull request), `Done`.
- **Label:** `role:*`, `priority:P0` (wajib) dan `priority:P1` (disederhanakan lebih dulu kalau mepet), `type:*`, serta `bug` untuk temuan saat uji.
- Tulis `Closes #<nomor>` di pull request supaya issue tertutup saat masuk `main`.
- Rapat 15 menit setiap dua hari: apa yang selesai, berikutnya apa, dan apa yang menghambat.
- Tugas dianggap selesai kalau memenuhi [SPEC.md](../SPEC.md) bagian 7.

## Perubahan dari backlog 17 Desember

- 35 issue lama disesuaikan isinya dan tetap memakai nomor yang sama; 6 issue baru dibuat.
- Selesai: [#54](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/54), [#55](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/55), [#56](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/56) (data dan seed sudah ada di kode).
- Tidak dilanjutkan: [#71](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/71), [#73](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/73), [#84](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/84), [#85](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/85), [#86](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/86), [#87](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/87), [#88](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/88) (digabung ke tugas lain atau di luar PRD; alasannya di komentar masing-masing).
- Issue #1–#49 milik ide lama dan sudah ditutup sebelumnya.
