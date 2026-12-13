# Panduan tugas tim SOFTWAEEE untuk BUYWAEE

Dec 13, 2026 · @Septyo

## Cara memakai dokumen ini

Setiap anggota membaca tab ini dulu, lalu tab perannya sendiri. Dokumen ini menjawab **siapa mengerjakan apa dan kapan**. Detail teknisnya (skema, API, *tools*) tetap ada di Doc, sedangkan alasan produknya ada di Doc.

| Peran | Orang | Tab | Fokus utama | Tugas dokumen |
| --- | --- | --- | --- | --- |
| Frontend | 1 | Frontend | Desain UI/UX, halaman toko, chat agen, kartu persetujuan | Poster, video, survei |
| Backend dan data | 2 (Backend 1: data dan transaksi, Backend 2: katalog dan perhitungan) | Backend dan data | Skema database, data sintetis, API, *tools* untuk LLM | README, data demo |
| LLM | 1 | LLM | Setup Gemini, loop agen, *prompt*, testing, evaluasi | Proposal teknis, naskah video |

Setiap tab peran disusun dengan urutan yang sama: tanggung jawab, isi pekerjaan, daftar tugas per minggu yang bisa dicentang, lalu definisi selesai.

## Analisis project

BUYWAEE adalah e-commerce tiruan dengan agen AI. Agen ini mengubah satu permintaan belanja menjadi pesanan yang hemat, dan setiap langkah penting tetap disetujui pembeli. Waktu efektif tim sekitar 3,5 minggu: dari 13 Desember 2026 sampai pengumpulan **6 Januari 2027 pukul 23.59 WIB**.

| Hal | Isi |
| --- | --- |
| Masalah | Belanja banyak barang sekaligus memakan waktu, dan memilih yang termurah per barang belum tentu termurah totalnya karena voucher, ongkir, dan promo berlapis |
| Pelanggan utama | Pelaku UMKM yang belanja dari daftar dan modal tertentu, misalnya buka kedai kopi dengan modal Rp3 juta |
| Solusi | Agen memecah kebutuhan jadi daftar barang, mencari dan menilai produk, menghitung kombinasi toko dan voucher termurah, lalu meminta persetujuan daftar dan PIN sebelum membayar |
| Prinsip teknis | LLM memilih *tool*, backend menjalankan *tool*. Semua angka berasal dari kode, bukan dari LLM |
| Skenario demo utama | "Aku mau buka kedai kopi susu. Siapkan peralatan dan bahan, modal 3 juta, sampai sebelum 5 Januari." |

**Yang dinilai juri di babak penyisihan:**

| Kriteria | Bobot | Peran yang paling menentukan |
| --- | --- | --- |
| Implementasi agen AI dan kolaborasi manusia | 25% | LLM, Backend 1 (persetujuan) |
| Fungsionalitas dan kualitas teknis | 20% | Semua |
| Identifikasi masalah dan nilai solusi | 20% | Semua (survei, proposal) |
| Arsitektur dan rekayasa teknis | 15% | Backend 2 (rumus dan optimasi), LLM |
| UI/UX dan poster | 10% | Frontend |
| Dampak dan keberlanjutan | 10% | LLM (proposal) |

**Syarat wajib dari guidebook** yang tidak boleh terlewat:

- Agen benar-benar memanggil *tool* (bukan sekadar menjawab teks), memecah instruksi menjadi beberapa langkah, dan berhenti di titik persetujuan sebelum aksi kritis.
- Semua data pribadi sintetis.
- Aplikasi ter-*deploy* dan bisa diakses juri, dengan akun demo.
- Repositori publik dengan README 9 bagian.
- Video 90 detik sampai 3 menit, satu kali rekam tanpa potongan, memperlihatkan alur user, pemanggilan *tool*, dan titik persetujuan.
- Kode, arsitektur, dan fitur inti dibekukan setelah 6 Januari 2027.

## Breakdown fitur

Fitur dibagi ke 3 tingkat prioritas. **P0** wajib jalan untuk video demo, **P1** wajib ada di versi lomba, dan **P2** dikerjakan hanya kalau P0 dan P1 sudah selesai. Kalau waktu mepet, potong dari P2 lebih dulu, jangan dari P0.

| Prioritas | Fitur | Penjelasan | FE | BE1 | BE2 | LLM |
| --- | --- | --- | --- | --- | --- | --- |
| P0 | Data sintetis + jebakan demo | Katalog, toko, harga, voucher, ongkir, akun demo |  | ✓ | ✓ |  |
| P0 | Katalog dan detail produk | Cari produk, lihat detail, bandingkan harga antar toko | ✓ | ✓ | ✓ |  |
| P0 | Chat agen + jejak kerja | Percakapan dengan agen dan langkah kerjanya tampil bertahap | ✓ |  |  | ✓ |
| P0 | Agen menyusun daftar belanja | Tujuan user dipecah jadi barang, jumlah, dan syarat. Agen bertanya kalau ada syarat yang tidak bisa ditebak | ✓ |  |  | ✓ |
| P0 | Cari dan nilai produk | Skor harga, kualitas, kepercayaan toko, dan kecepatan dengan alasan yang bisa dijelaskan |  |  | ✓ | ✓ |
| P0 | Optimasi keranjang dan voucher | Kombinasi toko dan voucher dengan total termurah sampai rumah |  |  | ✓ | ✓ |
| P0 | Persetujuan daftar | User meninjau, mengganti, atau menolak daftar sebelum keranjang diisi | ✓ | ✓ |  | ✓ |
| P0 | Persetujuan pembayaran + PIN | Kartu rincian, input PIN, backend membayar dan membuat pesanan | ✓ | ✓ |  | ✓ |
| P0 | Dompet dan riwayat pesanan | Bukti bahwa saldo berkurang dan pesanan tersimpan | ✓ | ✓ |  |  |
| P0 | Login akun demo + *deploy* | Juri bisa langsung masuk dan mencoba | ✓ | ✓ |  |  |
| P1 | Checkout hemat (F8) | "Checkout keranjangku, cariin yang paling hemat" sebagai skenario kedua | ✓ |  | ✓ | ✓ |
| P1 | Unggah foto atau PDF daftar belanja | Agen membaca daftar dari berkas | ✓ | ✓ |  | ✓ |
| P1 | Keranjang dan checkout manual | Belanja tanpa agen, seperti e-commerce biasa | ✓ | ✓ | ✓ |  |
| P1 | Agen beradaptasi saat stok habis | Endpoint demo mengubah stok, agen mencari alternatif dan minta persetujuan ulang |  | ✓ |  | ✓ |
| P1 | Evaluasi agen (8 skenario inti) | Skor otomatis untuk pemilihan *tool*, hasil, dan keamanan |  |  | ✓ | ✓ |
| P2 | Pelacakan pesanan | Riwayat status pengiriman simulasi | ✓ | ✓ |  |  |
| P2 | Tanda diskon palsu di tampilan | Grafik riwayat harga dan label peringatan | ✓ |  | ✓ |  |
| P2 | Dompet voucher kreator | Simpan kode voucher dari video | ✓ | ✓ |  | ✓ |
| P2 | Ringkasan ulasan | Agen merangkum ulasan produk | ✓ |  | ✓ | ✓ |

Keterangan: **BE1** = Backend 1 (data dan transaksi), **BE2** = Backend 2 (katalog dan perhitungan).

## Jadwal

&#91;embedded content: jadwal per peran · 4 minggu, 4 tonggak\]

Setiap peran punya satu fokus per minggu, dan keempat jalur bertemu di tonggak. Kalau satu tonggak meleset, bahas di rapat hari itu juga dan geser tugas antar orang, jangan menunggu minggu berikutnya. Tanggal per tugas ada di tab masing-masing peran.

## Titik koordinasi antar peran

Ada 10 serah terima yang menentukan apakah orang lain bisa lanjut bekerja. Kalau satu serah terima terlambat, kabari grup hari itu juga supaya pihak penerima bisa memakai data tiruan sementara.

| Tanggal target | Dari | Ke | Yang diserahkan |
| --- | --- | --- | --- |
| 14 Des | BE1 | Semua | Repositori monorepo jalan (`npm run dev`), `.env.example`, akses Supabase |
| 15 Des | BE1 + FE | Semua | Kontrak API katalog di `packages/contracts` (skema Zod + contoh JSON) |
| 16 Des | BE1 | BE2, LLM | Skema database final dan sudah di-migrasi |
| 17 Des | BE2 | FE, LLM | Data sintetis versi awal di `packages/db/data/generated/` |
| 19 Des | BE2 | LLM | Daftar fungsi `core` beserta bentuk masukan dan hasilnya, sebagai dasar *tools* |
| 22 Des | LLM | FE | Format kejadian *streaming* agen (`plan`, `tool_start`, `tool_end`, `approval_required`, ...) + contoh rekamannya |
| 24 Des | BE1 | FE, LLM | Kontrak persetujuan dan pembayaran (kartu persetujuan, endpoint PIN) |
| 26 Des | BE2 | LLM | Kunci jawaban skenario evaluasi (daftar barang dan total yang diharapkan) |
| 2 Jan | BE1 | Semua | URL *deploy* + akun demo yang stabil |
| 4 Jan | LLM | FE | Naskah video final |

**Aturan kontrak:** bentuk data yang sudah disepakati tidak boleh diubah diam-diam. Perubahan dilakukan lewat *pull request* ke `packages/contracts` yang diperiksa pihak pemakainya.

## Tugas bersama: dokumen lomba

Empat berkas wajib dan satu survei ikut dinilai, tetapi belum termasuk dalam peran teknis mana pun. Masing-masing dipegang satu orang, dan anggota lain menulis bagian yang mereka kuasai.

| Dokumen | Pemegang | Bantuan dari | Tenggat |
| --- | --- | --- | --- |
| Survei dan wawancara pelaku UMKM (bukti masalah) | Frontend | Semua, masing-masing mewawancarai 3–4 orang | 20 Des |
| Proposal teknis (PDF, sitasi IEEE) | LLM | BE1 menulis arsitektur dan data, BE2 menulis rumus dan optimasi, FE menulis UI/UX | 5 Jan |
| Poster digital | Frontend | LLM (isi), BE2 (diagram) | 5 Jan |
| Video demo (90 detik–3 menit, satu kali rekam) | Frontend (merekam) | LLM (naskah), BE1 (data demo siap) | 5 Jan |
| README 9 bagian | BE1 | Semua mengecek bagian *getting started* di laptop masing-masing | 5 Jan |
| Formulir pengumpulan | Ketua tim | – | 6 Jan, paling lambat siang |

- [ ] Daftar pertanyaan survei diambil dari bagian *Latar belakang dan masalah* di PRD
- [ ] README mencantumkan alat AI yang dipakai saat pengembangan dan sumber aset pihak ketiga, sesuai aturan guidebook
- [ ] Video direkam dari aplikasi yang sudah ter-*deploy*, bukan dari laptop lokal
- [ ] Semua berkas dicek silang oleh satu anggota lain sebelum diunggah

## Aturan kerja dan definisi selesai

Tim memakai satu papan tugas (GitHub Projects) yang diisi dari daftar tugas di tab tiap peran, dan rapat singkat 15 menit setiap dua hari.

**Aturan kerja:**

- **Rapat 15 menit** setiap dua hari. Tiap orang menjawab tiga hal: apa yang selesai, apa yang dikerjakan berikutnya, dan apa yang menghambat.
- **Satu fitur, satu *branch*.** Gabung ke `main` lewat *pull request* yang diperiksa satu anggota lain. `main` harus selalu bisa di-*deploy*.
- **Kepemilikan file jelas.** Mengubah folder milik peran lain hanya lewat *pull request* yang diperiksa pemiliknya.
- **Tidak ada rahasia di repositori.** Kunci API hanya ada di `.env` masing-masing dan di pengaturan Vercel.
- **Hanya data sintetis.** Jangan memakai data orang sungguhan, termasuk hasil survei yang menyebut nama.

**Satu tugas dianggap selesai kalau:**

- [ ] Kodenya sudah masuk `main` lewat *pull request*
- [ ] `npm run typecheck` dan `npm test` lulus
- [ ] Fiturnya berjalan di aplikasi yang ter-*deploy*, bukan hanya di laptop sendiri
- [ ] Sudah dicoba oleh satu anggota lain
- [ ] Kalau mengubah bentuk data atau perilaku agen, dokumen rancangan dan skenario evaluasi ikut diperbarui
