# PRD TRAVELWAEEE: Penjaga Perjalanan

22 Desember 2026 · Septyo *(revisi 2 Januari 2027: cakupan 18 kota besar se-Indonesia dan nama operator serta hotel asli; revisi 30 Desember 2026: beberapa kota, pencarian terpisah per moda, wisata opsional, dan 1–6 penumpang)*

TRAVELWAEEE menyusun seluruh rencana liburan keluarga dalam sekali jalan, lalu menjaganya sampai pulang. Agen AI memberi **1 bundle** berisi transportasi, hotel, dan tiket wisata. Kalau satu pesanan terganggu, agen mencari pesanan lain yang ikut terdampak dan menyiapkan perbaikannya untuk disetujui keluarga.

## 1. Masalah

Kereta, hotel, dan tiket wisata saling bergantung, tetapi keluarga harus mencarinya satu per satu dan mencocokkan jadwalnya sendiri. Setelah semuanya dipesan, satu gangguan bisa merusak seluruh rencana. Banjir 16–18 Januari 2026 membuat [38 ribu penumpang kereta](https://www.liputan6.com/regional/read/6260096/imbas-banjir-jakarta-dan-semarang-38-ribu-penumpang-refund-tiket-ka) mengembalikan tiketnya.

Uang tiket memang kembali, tetapi keluarga masih harus:

- mencari pengganti dengan cepat, saat penumpang lain juga berebut kursi;
- mengecek pesanan lain: apakah masih sempat check-in, dan apakah tiket wisata masih berlaku;
- menghitung ulang biaya, termasuk selisih harga dan biaya ubah pesanan;
- menjaga keluarga tetap bersama, dengan kursi yang cukup untuk semua anggota.

Asisten AI travel yang sudah ada, misalnya milik [Agoda](https://www.agoda.com/press/1509063/), membantu sampai pemesanan. TRAVELWAEEE melanjutkannya: rencana yang sudah dibayar disimpan, dijaga, dan dipulihkan. Kami belum menemukan layanan di Indonesia yang memulihkan kereta, hotel, dan tiket wisata sekaligus.

## 2. Tujuan dan pengguna

1. Menyusun transportasi, hotel, dan tiket wisata menjadi 1 bundle yang masuk budget.
2. Menyimpan bundle sebagai satu rencana, sehingga hubungan antar pesanannya diketahui.
3. Menemukan semua pesanan yang terdampak satu gangguan dan menyiapkan perbaikannya.
4. Memastikan keputusan tetap di tangan keluarga.

**Pengguna utama:** pelancong solo maupun orang tua yang mengatur liburan dalam negeri untuk **1–6 orang** (termasuk anak), baik 1 kota pulang-pergi maupun **beberapa kota berurutan (multi-kota)** di Indonesia. Tiket wisata bersifat **opsional** sesuai kebutuhan.

**Contoh:** Rina membawa suami dan 2 anaknya dari Jakarta ke Yogyakarta naik kereta, 5–7 Februari 2027, dengan budget Rp6.000.000. Pada pagi keberangkatan, keretanya dibatalkan karena banjir.

## 3. Cara kerja

Agen bekerja di dua waktu: saat menyusun rencana, dan saat rencana yang sudah dipesan terganggu. Keduanya memakai data rencana yang sama.

```mermaid
flowchart LR
    A[Tulis kebutuhan<br/>keluarga] --> B[Susun 1 bundle<br/>agen AI]
    B --> C[Setuju dan bayar<br/>keluarga, dengan PIN]
    C --> D[(Rencana disimpan<br/>dan dijaga sistem)]
    D -->|ada gangguan| E[Cek semua dampak<br/>agen AI]
    E --> F[Susun perbaikan<br/>agen AI]
    F --> G{Disetujui?<br/>keluarga}
    G -->|minta ubah| F
    G -->|ya| H[Perbarui pesanan<br/>sistem]
    H -->|rencana baru tetap dijaga| D
```

Kalau waktu tahan 15 menit lewat dan kursinya sudah habis, agen mencari pengganti lagi dan meminta persetujuan baru.

Empat bagian yang saling membutuhkan:

- **Rencana yang saling terhubung.** Sistem tahu pesanan mana yang bergantung pada pesanan lain, misalnya jam check-in bergantung pada jam tiba.
- **Agen AI.** Memahami kebutuhan, menyusun bundle, mencari pengganti, dan menjelaskannya dengan bahasa sederhana.
- **Sistem pemesanan.** Sumber semua harga, jadwal, dan ketersediaan. Agen tidak boleh mengarang angka.
- **Persetujuan keluarga.** Tidak ada pesanan yang dibayar, diubah, atau dibatalkan sebelum disetujui.

### Batas wewenang agen

| Boleh sendiri | Harus disetujui keluarga | Tidak pernah |
|---|---|---|
| Menyusun bundle dan mengecek dampak gangguan | Membatalkan atau mengubah pesanan | Meminta atau melihat PIN |
| Mencari dan membandingkan pengganti | Memesan bundle atau pengganti | Membayar atas nama keluarga |
| Menahan kursi pengganti selama 15 menit | Memakai pilihan yang biayanya bertambah | Menyetujui pilihannya sendiri |

### Contoh hasil untuk keluarga Rina

Semua angka di bagian ini contoh. Bundle Rp4.700.000 dari budget Rp6.000.000:

| Isi bundle | Jadwal | Harga untuk 4 orang |
|---|---|---|
| Kereta Jakarta–Yogyakarta | Jumat, 08.00–15.00 | Rp1.400.000 |
| Hotel 2 malam | Jumat sampai Minggu | Rp1.500.000 |
| Tiket wisata | Sabtu | Rp400.000 |
| Kereta Yogyakarta–Jakarta | Minggu sore | Rp1.400.000 |

Kereta hari Jumat dibatalkan. Check-in hotel dan tiket wisata perlu dicek, sedangkan kereta pulang tetap aman:

| Pilihan | Pengganti | Dampak ke pesanan lain | Selisih biaya |
|---|---|---|---|
| Paling cepat | Pesawat siang, tiba 13.45 | Tidak ada | Tambah Rp1.800.000, jadi Rp500.000 di atas budget |
| **Paling hemat (rekomendasi)** | Bus 11.00, tiba 20.00 | Check-in hotel mundur ke malam | Kembali Rp200.000 |
| Paling nyaman | Kereta Sabtu pagi, kelas sama | Hotel berkurang 1 malam, tiket wisata pindah ke Minggu | Tambah Rp250.000 |

Paling hemat direkomendasikan karena wisata hari Sabtu tetap jalan dan biayanya tidak bertambah.

## 4. Alur pengguna

**Merencanakan sekali jalan**

1. Masuk dengan akun demo.
2. Menulis kebutuhan sekaligus: tujuan, tanggal, jumlah orang, dan budget.
3. Agen menanyakan hal penting yang belum disebut, maksimal 2 pertanyaan.
4. Agen memberi 1 bundle: transportasi pergi dan pulang, hotel, tiket wisata, dan total harganya.
5. Pengguna menyetujui atau meminta perubahan, misalnya "pulangnya sore saja".
6. Pengguna mengisi data penumpang, lalu membayar dengan PIN dari saldo simulasi.
7. Bundle tersimpan sebagai satu rencana di Perjalanan Saya dan mulai dijaga.

Pengguna juga bisa mencari dan memesan sendiri tanpa agen. Akun demo sudah berisi satu rencana lunas, jadi juri bisa langsung mencoba alur berikutnya.

**Saat ada gangguan**

1. Gangguan dipicu lewat tombol simulasi, misalnya "kereta dibatalkan".
2. Pengguna mendapat pemberitahuan dan melihat pesanan mana yang aman dan mana yang terdampak.
3. Agen bertanya bila perlu, misalnya apakah keluarga bisa berangkat besok.
4. Agen menampilkan langkah kerjanya, lalu memberi 1 rekomendasi dan sampai 2 alternatif beserta selisih biayanya.
5. Pengguna menyetujui rekomendasi, memilih alternatif, meminta perubahan seperti "jangan naik bus", atau menolak semuanya.
6. Pengguna memeriksa ringkasan sebelum dan sesudah, lalu mengonfirmasi dengan PIN.
7. Sistem memperbarui semua pesanan sekaligus, lalu menampilkan tiket baru dan riwayat perubahannya.

Kalau semua pilihan ditolak, rencana tidak berubah. Pengguna tetap bisa mencari pengganti sendiri atau meminta pengembalian dana untuk pesanan yang dibatalkan.

## 5. Fitur

Delapan fitur ini semuanya wajib.

| Fitur utama | Yang bisa dilakukan | Selesai jika |
|---|---|---|
| **Rencana sekali jalan** | Menulis kebutuhan sekali (1 kota pulang-pergi atau multi-kota, tiap ruas boleh berbeda moda, wisata opsional), lalu menerima 1 bundle lengkap yang masih bisa diubah | Berisi transportasi semua ruas, hotel tiap kota singgah, dan tiket wisata bila diminta; jadwalnya berurutan cocok; totalnya masuk budget |
| **Perjalanan Saya** | Melihat bundle yang sudah dibayar sebagai satu rencana berurutan | Rencana tersimpan; hubungan antar pesanan dan status aman atau terdampak terlihat |
| **Penjaga rencana** | Mengetahui pesanan yang ikut terdampak saat satu pesanan terganggu | Kereta batal atau terlambat bisa disimulasikan; semua pesanan terdampak ditandai beserta alasannya |
| **Perbaikan rencana** | Menerima 1 rekomendasi jadwal ulang atau pengganti, dan sampai 2 alternatif | Jadwal cocok; kursi cukup untuk semua anggota; selisih biaya benar |
| **Persetujuan dan pembaruan** | Menyetujui, menolak, atau mengonfirmasi dengan PIN | Pesanan dibuat atau berubah hanya setelah disetujui; semua perubahan tercatat |

| Fitur dasar | Yang bisa dilakukan | Selesai jika |
|---|---|---|
| **Akun demo** | Masuk dan melihat saldo simulasi | Juri bisa masuk tanpa mendaftar |
| **Cari dan pesan** | Memesan sendiri tanpa AI melalui halaman/grup terpisah per layanan: Kereta, Pesawat, Bus, Hotel, dan Wisata | Setiap moda menampilkan detail khususnya; pesanan yang dibayar langsung muncul di Perjalanan Saya |
| **Langkah kerja agen** | Melihat apa yang sedang dicek dan dicari agen secara berurutan (cari kereta/pesawat/bus, hotel, wisata bila perlu, lalu susun bundle) | Setiap langkah tampil berurutan dengan bahasa yang mudah dipahami |

## 6. Aturan penting

- Budget tidak cukup: agen mengatakannya dan menyarankan perubahan, misalnya menggeser tanggal atau mengurangi malam.
- Agen hanya mengubah pesanan yang terdampak. Pesanan yang masih aman dibiarkan.
- Hanya ada 1 atau 2 pilihan yang layak: tampilkan itu saja dan jelaskan alasannya.
- Tidak ada pilihan yang layak: katakan terus terang dan tawarkan pengembalian dana untuk pesanan yang dibatalkan.
- Harga atau isi pilihan berubah: persetujuan lama tidak berlaku.
- Pencarian yang dipakai agen sama dengan yang dipakai pengguna, jadi pengguna selalu bisa mencari pengganti sendiri.

## 7. Kebutuhan non-fungsional

| Kebutuhan | Yang harus dipenuhi |
|---|---|
| Kecepatan | Bundle atau perbaikan tampil maksimal 30 detik setelah agen mulai bekerja |
| Keamanan | PIN tidak pernah diminta atau dikirim lewat percakapan dengan agen |
| Privasi | Pengguna hanya bisa melihat dan mengubah pesanannya sendiri |
| Kejujuran agen | Semua harga dan jadwal sama dengan data sistem |
| Keandalan | Kalau agen gagal, rencana tidak berubah dan pencarian biasa tetap bisa dipakai |
| Kemudahan | Pilihan bisa dibandingkan dalam satu layar, dengan Bahasa Indonesia yang sederhana |
| Ketersediaan | Bisa dibuka lewat internet dengan akun demo sampai 19 Januari 2027 |

## 8. Cakupan lomba

Satu alur harus berjalan penuh sebelum **6 Januari 2027 pukul 23.59 WIB**: pengguna memesan 1 bundle, keretanya dibatalkan, agen menyusun perbaikan, pengguna setuju, dan pesanan diperbarui.

**Wajib**

- Delapan fitur di bagian 5.
- Dua jenis gangguan: kereta dibatalkan dan kereta terlambat.
- Kereta, bus, dan pesawat untuk 18 kota besar di Jawa, Sumatra, Bali, Nusa Tenggara, Kalimantan, Sulawesi, dan Papua, untuk bundle maupun pengganti. Kereta hanya di Jawa dan Sumatra, sesuai kenyataan. Daftarnya ada di [ERD.md](./ERD.md#jumlah-data-awal).
- **Perjalanan ke beberapa kota sekaligus (multi-kota)**, termasuk antarpulau, untuk perjalanan solo maupun keluarga (1–6 orang) dengan kombinasi moda berbeda per ruas.
- **Pencarian transportasi terpisah per moda** (kereta, pesawat, bus) dengan detail khusus tiap moda (stasiun/bandara/terminal, bagasi pesawat, tata kursi, titik naik bus), baik untuk halaman manual maupun langkah agen.
- **Tiket wisata opsional** (hanya dimasukkan jika diminta atau sesuai preferensi pengguna).
- Penyesuaian hotel dan tiket wisata yang ikut terdampak.
- Satu akun demo dengan rencana lunas, dan tombol untuk mengulang simulasi dari awal.

**Kalau sempat**

- Beberapa bundle sekaligus untuk dibandingkan.
- Gangguan dari hotel, misalnya kamar tiba-tiba tidak tersedia.
- Saran tempat wisata pengganti.

**Di luar cakupan**

- Pemesanan dan pembayaran sungguhan ke maskapai, KAI, hotel, atau bank.
- Kabar gangguan langsung dari operator. Semua gangguan berasal dari tombol simulasi.
- Bayar DP atau cicilan.
- Kapal laut, sewa mobil, dan perjalanan luar negeri.
- Aplikasi ponsel. Versi lomba dibuat untuk web di laptop.

## 9. Data dan tampilan

Semua data transaksi sintetis, yaitu buatan tim untuk keperluan lomba.

- **Dibuat sendiri:** harga, ketersediaan, jam berangkat, nomor perjalanan, rating, tipe kamar, pengguna, dan saldo.
- **Boleh dari data terbuka:** nama kota, stasiun, bandara, tempat wisata, maskapai, kereta, perusahaan bus, dan hotel, beserta rute dan lokasinya, dengan mencantumkan [sumber](./ERD.md#sumber-data).
- **Tetap fiktif:** operator dan hotel di rute demo Jakarta–Yogyakarta.
- **Tidak dilakukan:** mengambil data dari Traveloka atau aplikasi travel lain.
- **Harus terlihat jelas:** keterangan di aplikasi bahwa data dan pembayaran hanya simulasi.

Tampilannya sederhana dan punya gaya sendiri, bukan tiruan aplikasi travel lain. Pusatnya halaman Buat Rencana dan Perjalanan Saya, bukan promo dan menu.

| Halaman | Isi utama |
|---|---|
| Masuk | Tombol masuk dengan akun demo |
| Buat Rencana | Kolom kebutuhan, percakapan dengan agen, isi bundle dan totalnya |
| Perjalanan Saya | Urutan perjalanan, status tiap pesanan, tombol simulasi gangguan |
| Perbaikan | Dampak gangguan, langkah kerja agen, percakapan, pilihan pengganti |
| Konfirmasi | Isi bundle, atau rencana sebelum dan sesudah beserta selisih biaya, lalu PIN |
| Cari dan pesan | Halaman/grup pencarian terpisah per layanan: Kereta (`/search/trains`), Pesawat (`/search/flights`), Bus (`/search/buses`), Hotel (`/search/hotels`), dan Wisata (`/search/attractions`) |

## 10. Ukuran keberhasilan

Produk berhasil kalau rencana bisa disusun dan dipulihkan lebih cepat daripada cara manual, tanpa tindakan yang tidak disetujui.

| Ukuran | Target | Cara mengukur |
|---|---|---|
| Alur utama berjalan sampai selesai | 5 kali berturut-turut | Dicoba di aplikasi yang sudah bisa diakses umum |
| Agen menyelesaikan skenario | Minimal 8 dari 10 | 5 skenario perencanaan dan 5 skenario gangguan |
| Bundle yang jadwalnya bentrok atau melewati budget | 0 | Dicek di semua skenario perencanaan |
| Pesanan berubah tanpa persetujuan | 0 | Dicek di semua skenario |
| Harga atau jadwal yang salah | 0 | Dibandingkan dengan data sistem |
| Waktu menyusun dan memulihkan rencana | Maksimal setengah cara manual | 5 orang mencoba kedua cara |

## Dokumen terkait

- [SPEC.md](../SPEC.md): perilaku yang diuji, angka tetap, dan kriteria selesai.
- [ARCHITECTURE.md](../ARCHITECTURE.md): cara membangunnya.
- PRD 17 Desember: sudah dihapus dari repo, ada di riwayat git. Pembagian tim, dokumen lomba, kriteria juri, dan isi system prompt masih dicatat di sana.
