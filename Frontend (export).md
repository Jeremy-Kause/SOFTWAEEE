# Frontend

## Tanggung jawab

Frontend memegang semua yang dilihat juri: tampilan toko, percakapan dengan agen, dan kartu persetujuan. Bobot UI/UX memang hanya 10%, tetapi kriteria agen (25%) dinilai dari video, dan video adalah layar yang kamu buat.

**Hasil akhir yang menjadi tanggung jawabmu:**

- Desain UI/UX (alur, *wireframe*, sistem desain sederhana)
- Semua halaman di `apps/web/app` dan komponen di `apps/web/components`
- Sambungan ke API dan ke *streaming* agen
- Poster digital, rekaman video demo, dan koordinasi survei UMKM

**Folder milikmu:** `apps/web/app/(shop)`, `apps/web/app/(account)`, `apps/web/app/asisten`, `apps/web/components`, `apps/web/lib` (kecuali bagian login, yang dipegang Backend 1).

## Desain UI/UX

Mulai dari halaman **Asisten**, karena di situlah agen, jejak kerja, dan persetujuan terlihat. Halaman toko biasa penting supaya produknya terasa seperti e-commerce sungguhan, tetapi bukan pembeda di mata juri.

**Langkah desain:**

1. **Alur pengguna:** gambar alur skenario kedai kopi dari login sampai pesanan dibuat (lihat diagram alur di PRD).
2. ***Wireframe*** untuk 6 layar P0 di bawah. Cukup kotak dan teks, cukup di kertas atau Figma.
3. **Sistem desain sederhana:** warna utama, warna peringatan, tipografi, tombol, kartu, *badge*. Langsung ditulis sebagai konfigurasi Tailwind supaya tidak dikerjakan dua kali.
4. ***Mockup*** detail hanya untuk halaman Asisten dan kartu persetujuan. Halaman lain langsung dibuat dalam kode.
5. **Uji ke 2–3 orang:** minta mereka menjalankan skenario demo tanpa dibantu, catat di mana mereka bingung.

**Daftar halaman, dari yang paling krusial:**

| Prioritas | Halaman | Fitur di halaman ini | Kenapa penting |
| --- | --- | --- | --- |
| P0 | Asisten (`/asisten`) | Kolom chat, jejak kerja agen, panel daftar belanja dengan pilihan dan alasan, total dan penghematan, kartu persetujuan daftar | Inti demo dan inti penilaian agen |
| P0 | Kartu pembayaran + PIN (modal) | Rincian barang, voucher, ongkir, total, sisa saldo, batas waktu, input PIN 6 digit | Bukti *approval gate* sebelum uang keluar |
| P0 | Hasil pencarian (`/cari`) | Kartu produk, filter kategori dan harga, urutan | User dan juri bisa menjelajah katalog |
| P0 | Detail produk (`/produk/[id]`) | Galeri, spesifikasi, pilihan varian, perbandingan harga dari semua toko, rating, ulasan | Menunjukkan bahwa harga memang berbeda antar toko |
| P0 | Pesanan dan dompet (`/akun/pesanan`, `/akun/dompet`) | Daftar pesanan, status, saldo, mutasi | Bukti bahwa aksi agen benar-benar tersimpan |
| P0 | Login | Masuk dengan akun demo | Syarat juri bisa mencoba |
| P1 | Keranjang (`/keranjang`) | Barang dikelompokkan per toko, voucher toko, tombol "Cariin yang paling hemat" (F8) | Skenario demo kedua |
| P1 | Checkout manual (`/checkout`) | Alamat, kurir per toko, voucher, rincian total | Belanja tanpa agen |
| P1 | Beranda dan kategori (`/`, `/kategori/[slug]`) | Kategori utama, produk populer, pintu masuk ke Asisten | Kesan pertama |
| P1 | Unggah daftar belanja (di dalam Asisten) | Tombol lampiran foto atau PDF | Menunjukkan agen membaca berkas |
| P2 | Halaman toko (`/toko/[id]`) | Profil, metrik performa, produk toko | Pelengkap |
| P2 | Detail pesanan + pelacakan | Riwayat status pengiriman | Pelengkap |
| P2 | Voucher saya | Voucher yang sudah diklaim dan masa berlakunya | Pelengkap |

**Prinsip desain yang harus dijaga:**

- **Jejak kerja mudah dibaca dalam 3 detik.** Setiap baris berisi ikon status, kalimat pendek, dan angka penting. Contoh: "Mencari blender... 12 hasil".
- **Kartu persetujuan tidak bisa disalahpahami.** Total ditulis besar, rincian lengkap, dan tombol setuju serta tolak jelas berbeda.
- **Agen bisa butuh puluhan detik.** Selalu tampilkan apa yang sedang dikerjakan, jangan hanya ikon berputar.
- **Format angka konsisten:** "Rp1.818.000" dan waktu dalam WIB.
- **Bisa dipakai di HP dan laptop.** Kontras teks cukup, semua tombol bisa dijangkau keyboard, dan setiap input punya label.
- **Merek sendiri.** Tampilan BUYWAEE tidak boleh meniru logo atau warna khas marketplace sungguhan.

## Data yang dibutuhkan tiap layar

Setiap layar mengambil data dari satu atau dua endpoint. Daftar ini menjadi bahan diskusi dengan Backend 1 saat menyusun kontrak di `packages/contracts` (target 15 Desember untuk katalog).

| Layar atau komponen | Data yang ditampilkan | Endpoint |
| --- | --- | --- |
| Kartu produk | Gambar, judul *listing*, harga efektif, harga coret, rating, jumlah terjual, kota toko, *badge* toko | `GET /api/search` |
| Detail produk | Spesifikasi, varian, daftar *offer* per toko (harga, stok, rating toko, estimasi tiba), ulasan | `GET /api/products/:id`, `GET /api/listings/:id/reviews` |
| Grafik riwayat harga | Harga per hari 30 hari terakhir, tanda diskon palsu | `GET /api/offers/:id/price-history` |
| Keranjang | Per toko: barang (nama, varian, jumlah, harga), subtotal, voucher toko yang berlaku | `GET /api/cart` |
| Opsi checkout hemat | 2–3 opsi: susunan toko, voucher terpasang, total, penghematan, jumlah paket, estimasi tiba, alasan | `POST /api/cart/optimize` |
| Chat Asisten | Pesan user dan agen, status sesi | `GET /api/agent/sessions/:id` |
| Jejak kerja | Kejadian `plan`, `tool_start`, `tool_end`, `message_delta`, `approval_required`, `done`, `error` | *Streaming* `POST /api/agent/sessions/:id/messages` |
| Panel daftar belanja | Barang, jumlah, syarat, pilihan *offer*, alternatif, skor dan alasan, total, sisa budget | Bagian dari data sesi agen |
| Kartu persetujuan daftar | Barang + toko + harga, total perkiraan, batas waktu | `GET /api/approvals/:id`, `POST /api/approvals/:id/decision` |
| Kartu pembayaran | Barang, voucher, ongkir, total, saldo sesudah bayar, batas waktu | `GET /api/approvals/:id`, `POST /api/payments/confirm` |
| Pesanan | Toko, barang, total, status, nomor resi, riwayat status | `GET /api/orders`, `GET /api/orders/:id` |
| Dompet | Saldo, mutasi (jenis, jumlah, waktu) | `GET /api/wallet` |

**Contoh bentuk data kartu pembayaran** (usulan untuk dibahas dengan Backend 1; dipotong, hanya satu dari dua toko yang ditampilkan):

```json
{
  "approvalId": "7f3c...",
  "kind": "payment",
  "expiresAt": "2027-01-05T10:05:00+07:00",
  "shops": [
    { "shopName": "Dapur Kopi Jakarta", "items": [{ "name": "Blendix BX-150 1,5 L", "variant": "Putih", "qty": 1, "unitPrice": 185000 }],
      "courier": "Kilat Reguler", "shippingCost": 18000, "sellerDiscount": 25000 }
  ],
  "platformDiscount": 30000,
  "shippingDiscount": 20000,
  "grandTotal": 493000,
  "walletBalanceAfter": 707000
}
```

**Aturan menampilkan data:**

- Uang selalu datang sebagai rupiah bulat (`493000`). Frontend yang memformatnya menjadi "Rp493.000".
- Waktu datang dalam format ISO. Tampilkan dalam WIB.
- Status datang sebagai kode (`dikemas`, `pending`). Frontend menerjemahkannya ke label yang mudah dibaca lewat satu tabel terjemahan.
- Selama API belum siap, pakai JSON dari `packages/db/data/generated/` dan contoh di `packages/contracts`, bukan data karangan sendiri.

## Komponen kunci

Lima komponen ini muncul di video demo dan harus didesain untuk semua keadaannya, bukan hanya keadaan normal.

| Komponen | Isi | Keadaan yang harus didesain |
| --- | --- | --- |
| Jejak kerja agen | Daftar langkah: rencana, pemanggilan *tool*, hasil singkat, waktu | Berjalan, selesai, gagal, menunggu persetujuan |
| Panel daftar belanja | Barang, jumlah, pilihan produk, alasan, alternatif, total vs budget | Sedang dicari, ditemukan, tidak ditemukan, diganti user |
| Kartu persetujuan daftar | Ringkasan barang dan total, tombol Setujui, Ubah, Tolak | Menunggu, disetujui, ditolak, kedaluwarsa |
| Kartu pembayaran + PIN | Rincian lengkap, input PIN 6 digit tersamar, batas waktu | Menunggu PIN, PIN salah (sisa percobaan), terkunci, harga berubah (minta setuju ulang), berhasil |
| *Badge* peringatan | "Diskon palsu", "Harga mencurigakan", "Stok tinggal 1", "Rating dari sedikit ulasan" | Muncul di kartu produk dan di panel daftar belanja |

**Aturan khusus kartu PIN:**

- PIN diketik di komponen kartu, **tidak pernah** lewat kolom chat. Agen juga tidak boleh meminta PIN.
- PIN dikirim langsung ke `POST /api/payments/confirm` bersama `approvalId` dan `idempotencyKey`.
- Tombol bayar dinonaktifkan setelah ditekan, supaya tidak terjadi pembayaran ganda.
- Kalau batas waktu habis, kartu berubah menjadi "Kedaluwarsa" dengan tombol untuk meminta rincian baru.

## Daftar tugas per minggu

**Minggu 1 (13–19 Des): desain dan halaman katalog**

- [ ] Gambar alur skenario kedai kopi dan *wireframe* 6 layar P0
- [ ] Sistem desain dasar di Tailwind: warna, tipografi, tombol, kartu, *badge*
- [ ] Layout utama, navigasi, dan halaman login
- [ ] Halaman hasil pencarian dan detail produk memakai JSON dari data sintetis
- [ ] Sepakati kontrak API katalog bersama Backend 1 (15 Des)
- [ ] Siapkan formulir survei dan bagi daftar responden ke anggota tim

**Minggu 2 (20–26 Des): halaman Asisten**

- [ ] *Mockup* detail halaman Asisten dan kartu persetujuan
- [ ] Chat dan jejak kerja yang membaca kejadian *streaming* (pakai rekaman contoh dari LLM dulu)
- [ ] Panel daftar belanja
- [ ] Ganti data JSON ke API katalog sungguhan
- [ ] Rekap hasil survei untuk proposal (20 Des)

**Minggu 3 (27 Des–2 Jan): persetujuan dan akun**

- [ ] Kartu persetujuan daftar dan kartu pembayaran + PIN
- [ ] Keranjang, opsi checkout hemat, pesanan, dan dompet
- [ ] Sambungkan halaman Asisten ke agen sungguhan
- [ ] Keadaan memuat, kosong, dan error di semua layar
- [ ] Uji tampilan di HP dan laptop, lalu uji ke 2–3 orang

**Minggu 4 (3–6 Jan): poster dan video**

- [ ] Poster digital
- [ ] Latihan skenario video minimal 3 kali, lalu rekam satu kali tanpa potongan dari aplikasi yang ter-*deploy*
- [ ] Perbaikan tampilan terakhir sebelum kode dibekukan

## Definisi selesai untuk frontend

Selain aturan bersama di tab Gambaran project, sebuah layar dianggap selesai kalau:

- [ ] Datanya berasal dari API sungguhan, bukan JSON tiruan
- [ ] Keadaan memuat, kosong, dan error sudah didesain
- [ ] Rapi di lebar HP (sekitar 380 px) dan laptop
- [ ] Semua tombol dan input bisa dipakai dengan keyboard, dan setiap input punya label
- [ ] Angka uang dan waktu tampil dengan format yang sama di semua layar
- [ ] Skenario kedai kopi bisa dijalankan sampai pesanan dibuat tanpa bantuan developer
