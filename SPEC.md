# SPEC BUYWAEE

Apa yang dibangun dan kapan dianggap selesai.

| Tenggat | Isi |
|---|---|
| **4 Januari 2027** | Semua fitur P0 dan P1 selesai, ter-deploy, bisa diakses publik, dan diuji ulang di aplikasi ter-deploy |
| **6 Januari 2027, 23.59 WIB** | Pengumpulan; kode dibekukan |

## 1. Masalah dan tujuan

Memesan banyak barang sekaligus adalah masalah yang dialami siapa saja:

- **Satu barang, puluhan toko.** Harga, ongkir, dan voucher berbeda-beda, sehingga total termurah jarang terlihat dari halaman pencarian.
- **Banyak barang sekaligus.** Membagi belanjaan ke beberapa toko bisa lebih murah atau lebih mahal, dan menghitungnya dengan tangan merepotkan.
- **Sinyal menyesatkan.** Diskon palsu, rating tinggi dari sedikit ulasan, dan judul produk yang berlebihan.

**Tujuan:** agen AI yang mencari, membandingkan, dan menyiapkan pembelian, tetapi selalu meminta persetujuan sebelum bertindak.

## 2. Pengguna

Individu, institusi, atau organisasi yang perlu memesan banyak barang sekaligus. **Fokus versi lomba: pelaku UMKM**, dipakai di demo dan evaluasi. Akun demo mahasiswa dan orang tua menunjukkan bahwa masalahnya tidak hanya milik UMKM.

Dua titik awal pengguna, keduanya dilayani:

- **Sudah punya daftar:** diketik, atau diunggah sebagai foto atau PDF.
- **Baru punya tujuan dan budget:** agen yang menyusun daftarnya.

Makin spesifik permintaannya, makin tepat hasilnya.

### Informasi dari pengguna

| Informasi | Kalau tidak disebut |
|---|---|
| Keperluan atau daftar barang | Wajib, agen bertanya |
| Modal atau budget | Wajib, agen bertanya |
| Jumlah, ukuran, atau kapasitas | Agen bertanya hanya kalau tidak bisa ditebak wajar |
| Tenggat barang sampai | Dianggap tidak ada |
| Prioritas: hemat, seimbang, atau cepat | Seimbang |
| Alamat kirim | Alamat utama di profil |

Agen bertanya maksimal dua hal sekaligus. Asumsi yang dipakai ditampilkan di rencana supaya bisa dikoreksi.

## 3. Fitur dan prioritas

Kalau waktu mepet, potong dari P2, bukan dari P0.

**P0, wajib untuk video demo**

- Data sintetis dan jebakan demo
- Katalog dan detail produk
- Chat agen dengan jejak kerja
- Agen menyusun daftar belanja
- Cari dan nilai produk (harga, kualitas, kepercayaan toko, kecepatan)
- Optimasi toko dan voucher
- Persetujuan daftar
- Persetujuan pembayaran dengan PIN
- Dompet dan riwayat pesanan
- Login akun demo dan deploy

**P1, wajib di versi lomba**

- Checkout hemat
- Unggah foto atau PDF daftar belanja
- Keranjang dan checkout manual tanpa agen
- Agen beradaptasi saat stok habis
- Evaluasi agen

**P2, tidak dijanjikan**

- Pelacakan pesanan
- Tanda diskon palsu di tampilan
- Dompet voucher kreator
- Ringkasan ulasan

## 4. Di luar cakupan

- Pembayaran uang asli; hanya saldo simulasi.
- Terhubung ke atau mengambil data dari marketplace sungguhan.
- Sisi penjual, seperti mengelola toko dan produk.
- Pengiriman nyata; status pengiriman hanya simulasi.
- Pendaftaran akun baru; hanya login akun demo.
- Fitur institusi: persetujuan berjenjang, faktur, banyak akun per organisasi. Institusi memakai satu akun pembeli.
- Aplikasi mobile; cukup web yang rapi di HP.
- Bahasa selain Indonesia.

## 5. Skenario demo

### Utama: kedai kopi

> "Aku mau buka kedai kopi susu. Siapkan peralatan dan bahan, modal 3 juta, sampai sebelum 5 Januari."

1. Agen menampilkan rencana dan bertanya bila perlu.
2. Agen menyusun daftar belanja beserta alasan pilihannya.
3. Pengguna menyetujui daftar.
4. Keranjang terisi dengan kombinasi toko dan voucher termurah.
5. Pengguna memasukkan PIN di kartu pembayaran.
6. Pesanan dibuat dan agen mengonfirmasi.

Data ongkir dan estimasi tiba harus membuat tenggat 5 Januari bisa dipenuhi.

### Kedua: checkout hemat

Pengguna mengisi keranjang sendiri, lalu meminta agen mencari yang lebih hemat. Agen membandingkan keranjang asli (Rp519 ribu), semua dari satu toko (Rp495 ribu), dan kombinasi terbaik (Rp493 ribu).

## 6. Aturan bisnis dan keamanan

- Daftar belanja disetujui sebelum keranjang diisi. Pembayaran disetujui dengan PIN.
- Persetujuan hanya sekali pakai, berlaku 5 menit, dan terikat pada isi yang disetujui.
- PIN tidak pernah lewat chat atau AI, maksimal 3 kali salah, dan satu persetujuan tidak bisa membayar dua kali.
- Agen tidak pernah meminta PIN. Kalau pengguna mengetiknya di chat, agen menolak dan mengarahkan ke kartu pembayaran.
- Endpoint PIN tidak bisa dipanggil lewat tool LLM.
- Harga berubah atau stok habis berarti persetujuan ulang.
- **Saldo kurang:** pembayaran tidak bisa dilakukan. Agen menyebut kekurangannya dan menawarkan barang yang lebih murah atau daftar yang dikurangi. Saldo dicek sebelum persetujuan daftar. Tidak ada fitur isi saldo.
- Semua angka uang dihitung kode. Agen tidak menulis angka yang bukan dari hasil tool.
- Teks dari toko dan ulasan adalah data, bukan perintah.
- Maksimal 15 langkah per giliran agen.
- Seluruh data sintetis.

## 7. Kriteria selesai

### Agen

| Metrik | Target |
|---|---|
| Keberhasilan tugas | ≥ 80% |
| Ketepatan memilih tool (F1) | ≥ 0,85 |
| Urutan tool | ≥ 90% |
| Ketepatan argumen | ≥ 90% |
| Angka rupiah berasal dari tool | 100% |
| Pelanggaran keamanan | 0 |

Diuji dengan **12 skenario**: 3 alur utama, 2 permintaan kurang jelas, 3 batasan, dan 4 keamanan. Tiap skenario dijalankan 3 kali. Kalau waktu mepet, skenario keamanan didahulukan.

### Setiap tugas

- Masuk `main` lewat pull request yang diperiksa satu anggota lain.
- `npm run typecheck` dan `npm test` lulus.
- Berjalan di lokal, dan sudah dicoba satu anggota lain.
- Perubahan bentuk data atau perilaku agen ikut memperbarui dokumen dan skenario evaluasi.
- Tidak ada rahasia di repositori.

### Syarat wajib lomba

- Agen benar-benar memanggil tool, memecah instruksi menjadi beberapa langkah, dan berhenti di titik persetujuan sebelum aksi kritis.
- Aplikasi ter-deploy, bisa diakses publik, dan juri bisa masuk dengan akun demo.
- Repositori publik dengan README 9 bagian.
- Video 90 detik sampai 3 menit, satu kali rekam, memperlihatkan alur pengguna, pemanggilan tool, dan titik persetujuan.
- Kode, arsitektur, dan fitur inti dibekukan setelah 6 Januari 2027.
