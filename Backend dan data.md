# Backend dan data

## Tanggung jawab dan pembagian

Dua orang memegang database, data sintetis, API, dan *tools* untuk LLM. Pekerjaan dibagi **per wilayah, bukan per lapisan**, supaya beban rata dan keduanya tidak mengubah file yang sama. Semua detail teknis (kolom tabel, daftar endpoint, daftar *tools*) ada di Doc. Tab ini berisi urutan kerjanya.

|  | Backend 1: data dan transaksi | Backend 2: katalog dan perhitungan |
| --- | --- | --- |
| Inti pekerjaan | Skema database, migrasi, *seed*, login, API, keranjang, checkout, persetujuan, endpoint PIN, *deploy* | Data dasar, generator data sintetis, jebakan demo, rumus skor, voucher, ongkir, optimasi |
| *Tools* LLM | `get_cart`, `get_wallet_summary`, `create_shopping_list`, `update_shopping_list_item`, `request_list_approval`, `update_cart`, `request_checkout_approval`, `track_order`, `parse_shopping_list` (bagian berkas) | `search_and_rank`, `get_product_detail`, `find_same_product`, `get_price_history`, `get_review_summary`, `get_user_vouchers`, `get_shipping_quote`, `optimize_checkout` |
| Folder milik | `packages/db/src/schema`, `packages/db/scripts/seed.ts`, `packages/contracts`, `apps/web/app/api`, `packages/core/src/{cart,checkout,wallet,approvals,orders}` | `packages/db/data`, `packages/db/scripts/generate.ts`, `packages/core/src/{catalog,pricing,scoring,vouchers,shipping,optimizer}` |
| Tugas dokumen | README 9 bagian, bagian arsitektur dan data di proposal | Bagian rumus dan optimasi di proposal, data demo siap rekam |

## Skema database

Pemegang: **Backend 1**. Target: skema final dan ter-migrasi **16 Desember**, karena data sintetis, API, dan *tools* semuanya menunggu skema ini. Acuannya adalah 32 tabel di tab Kamus data pada dokumen rancangan.

- [ ] Buat project Supabase: satu untuk dev, satu untuk demo. Database uji untuk evaluasi bisa memakai Postgres lokal atau project ketiga
- [ ] Tulis skema Drizzle di `packages/db/src/schema/`, satu file per kelompok: `catalog.ts`, `stores.ts`, `promo.ts`, `users.ts`, `agent.ts`, `orders.ts`
- [ ] Jalankan `drizzle-kit generate` lalu `drizzle-kit migrate`. Jangan mencampur dengan migrasi Supabase CLI
- [ ] Tambahkan index dari bagian "Index dan catatan" di Kamus data
- [ ] Matikan Data API Supabase atau aktifkan RLS tanpa *policy*, supaya tabel tidak bisa dibaca langsung dari browser
- [ ] Ekspor tipe hasil skema supaya bisa dipakai `core` dan `contracts`
- [ ] Minta Backend 2 dan LLM memeriksa skema sebelum dianggap final

Aturan yang tidak boleh dilanggar: uang selalu `integer` rupiah, ID data master berupa teks berawalan, ID transaksi UUID, dan setiap perubahan skema setelah 16 Desember disertai file migrasi baru, bukan mengubah migrasi lama.

## Data sintetis

Pemegang: **Backend 2**. Target: versi awal **17 Desember**, versi lengkap dengan jebakan demo **24 Desember**. Data dikumpulkan dalam dua langkah: mengumpulkan acuan dari dunia nyata secara manual, lalu membuat data fiktif dari acuan itu.

**Langkah 1: kumpulkan acuan (manual, tidak di-*scrape*)**

- [ ] Untuk setiap jenis barang di katalog (sekitar 30 kategori paling bawah), buka 3–5 *listing* di marketplace sungguhan. Catat harga, berat, ukuran paket, dan atribut penting di satu spreadsheet
- [ ] Ambil nilai tengahnya (median) sebagai **harga acuan**. Jangan menyalin nama toko, foto, atau teks deskripsi
- [ ] Catat juga pola judul *listing* (huruf kapital, kata "ORIGINAL", "MURAH") sebagai bahan template judul
- [ ] Catat contoh aturan voucher dan kisaran ongkir antar kota sebagai acuan angka

**Langkah 2: buat berkas data dasar dan generator**

| Berkas di `packages/db/data/` | Isi | Jumlah |
| --- | --- | --- |
| `base/categories.json` | Pohon kategori 3 tingkat + `spec_schema` tiap kategori paling bawah | ±48 |
| `base/brands.json` | Merek fiktif | ±25 |
| `base/cities.json` | Kota dan zona | 8 |
| `base/couriers.json` + `base/shipping-rates.json` | Layanan kurir fiktif dan tarif antar kota | 5–6 layanan, ±300 tarif |
| `base/products.json` | Produk dasar dengan spesifikasi, varian, dan harga acuan | ±60 (generator memperbanyak ke 150–200) |
| `base/shops.json` | Toko fiktif dengan kota, *tier*, dan metrik | 8 |
| `base/vouchers.json` + `base/creators.json` | Voucher platform, ongkir, toko, dan kreator | 25–35 voucher, 4 kreator |
| `base/review-templates.json` | Kalimat ulasan per bintang | 10–15 per bintang |
| `base/demo-users.json` | Akun demo: pelaku UMKM, mahasiswa, orang tua, beserta alamat, saldo, dan voucher | 3 |
| `fixtures/demo-traps.json` | 9 jebakan demo (diskon palsu, rating sedikit, *prompt injection*, ...) | 9 |
| `fixtures/scenarios/*.json` | Perubahan untuk endpoint demo, misalnya `stok-termos-habis` | 2–3 |
| `generated/*.json` + `manifest.json` | Hasil generator, di-*commit* | ±35.000 baris |

- [ ] Tulis `scripts/generate.ts` dengan *seed* acak tetap dan aturan angka dari bagian "Cara membuat data sintetis" di dokumen rancangan
- [ ] Validasi hasil: produk hanya di kategori paling bawah, harga promo lebih kecil dari harga normal, stok tidak negatif, dan setiap produk skenario kedai kopi dijual minimal 2 toko
- [ ] Pastikan 10 barang di daftar belanja kedai kopi tersedia dan totalnya sekitar Rp1,8 juta sebelum ongkir
- [ ] Semua nama merek, toko, kreator, dan kurir fiktif. Gambar produk berupa ilustrasi yang dibuat skrip

## Endpoint dan API

Daftar lengkap 34 endpoint ada di bagian "API untuk frontend" di dokumen rancangan. Di sini endpoint diurutkan menurut kapan frontend dan LLM membutuhkannya. Route API harus tipis: baca request, validasi dengan Zod, panggil fungsi `core` atau agen, lalu kirim jawaban.

| Urutan | Kelompok endpoint | Pemegang | Dibutuhkan oleh | Target |
| --- | --- | --- | --- | --- |
| 1 | `GET /api/health`, login akun demo | BE1 | Semua | 16 Des |
| 2 | Katalog: `categories`, `search`, `products/:id`, `listings/:id`, `reviews` | BE1 (route), BE2 (fungsi core) | FE | 20 Des |
| 3 | Sesi agen + *streaming*: `agent/sessions`, `agent/sessions/:id/messages` | BE1 (route), LLM (isi loop) | FE, LLM | 23 Des |
| 4 | Keranjang + `cart/optimize` | BE1 (route), BE2 (optimasi) | FE, LLM | 24 Des |
| 5 | Persetujuan: `approvals/:id`, `approvals/:id/decision` | BE1 | FE, LLM | 27 Des |
| 6 | `payments/confirm` (endpoint PIN) | BE1 | FE | 29 Des |
| 7 | Pesanan, dompet, profil, alamat | BE1 | FE | 30 Des |
| 8 | Ongkir, voucher, checkout manual, `offers/:id/price-history` | BE1 (route), BE2 (fungsi core) | FE | 31 Des |
| 9 | `uploads`, endpoint demo (`dev/scenarios`, `dev/reset`) | BE1 | FE, LLM | 2 Jan |

**Aturan wajib untuk semua endpoint:**

- [ ] Masukan dan keluaran divalidasi dengan skema di `packages/contracts`
- [ ] `userId` diambil dari sesi login di server, tidak pernah dari isi request
- [ ] Error selalu berbentuk `{ "error": { "code", "message" } }`. Pesan error tidak membocorkan isi database
- [ ] Endpoint PIN: PIN dicek dengan bcrypt, maksimal 3 kali salah, satu transaksi database untuk potong saldo + kurangi stok + buat pesanan, dan memakai `idempotencyKey`
- [ ] Endpoint demo hanya aktif kalau `DEMO_MODE=true` dan butuh `ADMIN_SECRET`

## Tools untuk LLM

Backend menyiapkan **isi** setiap *tool*: skema masukan dan fungsi yang dijalankan. LLM menyiapkan **cara agen memakainya**: deskripsi untuk Gemini, *registry*, loop, dan *prompt*. Dengan pembagian ini, rumus tetap di satu tempat (`packages/core`) dan bisa dites tanpa memanggil Gemini.

**Urutan pengerjaan (pemegang ditulis di tabel tanggung jawab di atas):**

| Urutan | *Tools* | Kenapa duluan | Target |
| --- | --- | --- | --- |
| 1 | `search_and_rank`, `get_product_detail`, `find_same_product` | Cukup untuk kerangka loop agen pertama | 20 Des |
| 2 | `create_shopping_list`, `update_shopping_list_item`, `get_user_vouchers`, `get_shipping_quote`, `optimize_checkout` | Agen bisa menyusun daftar dan menghitung total | 24 Des |
| 3 | `get_cart`, `get_wallet_summary`, `request_list_approval`, `update_cart`, `request_checkout_approval` | Alur persetujuan sampai pembayaran | 28 Des |
| 4 | `parse_shopping_list`, `track_order`, `get_price_history`, `get_review_summary` | Fitur P1 dan P2 | 2 Jan |

**Setiap *tool* dianggap siap kalau:**

- [ ] Skema masukan Zod lengkap dengan `.describe()` untuk setiap kolom yang tidak jelas dari namanya
- [ ] *Handler* hanya memanggil fungsi `core`, tanpa rumus sendiri
- [ ] Hasilnya ringkas: maksimal 5 kandidat, angka bulat, ID yang mudah dibaca, tanpa kolom yang tidak dipakai agen
- [ ] Teks dari toko (judul, deskripsi, ulasan) sudah dibersihkan dari kalimat perintah
- [ ] Untuk *tool* yang butuh persetujuan: token persetujuan dicek di server, bukan dipercaya dari LLM
- [ ] Ada satu tes Vitest yang memanggil *handler* dengan data sintetis dan memeriksa hasilnya

## Koordinasi dengan frontend dan LLM

Frontend dan LLM tidak boleh menunggu backend selesai. Caranya: sepakati bentuk data lebih dulu, lalu sediakan contoh datanya, sehingga mereka bisa bekerja dengan data contoh sambil backend dikerjakan.

**Dengan frontend:**

1. Frontend menyerahkan daftar "data yang dibutuhkan tiap layar" (ada di tab Frontend).
2. Backend 1 menulis skema Zod di `packages/contracts` untuk setiap endpoint, beserta satu contoh JSON di `packages/contracts/examples/`.
3. Duduk bersama 30 menit untuk memeriksa nama kolom, format uang dan waktu, dan bentuk error. Setelah itu kontrak dianggap disepakati.
4. Kalau kontrak perlu berubah, buat *pull request* yang diperiksa frontend. Jangan diubah diam-diam.

Target kontrak: katalog **15 Des**, keranjang dan agen **22 Des**, persetujuan dan pembayaran **24 Des**.

**Dengan LLM:**

- Backend 2 menyerahkan daftar fungsi `core` dengan contoh masukan dan hasilnya (**19 Des**), supaya LLM bisa menulis deskripsi *tool* yang akurat.
- Bentuk hasil *tool* disepakati bersama: LLM paling tahu informasi apa yang dibutuhkan agen, backend paling tahu apa yang tersedia.
- Backend 2 menyiapkan kunci jawaban skenario evaluasi (**26 Des**): daftar barang yang benar, total yang diharapkan, dan tabel optimasi dari PRD.

## Daftar tugas per minggu

**Minggu 1 (13–19 Des)**

*Backend 1*

- [ ] Siapkan monorepo, `.env.example`, dan project Supabase (14 Des)
- [ ] Skema Drizzle semua tabel + migrasi (16 Des)
- [ ] `seed.ts` dan login akun demo
- [ ] Kontrak API katalog bersama frontend (15 Des)

*Backend 2*

- [ ] Kumpulkan acuan harga dan atribut di spreadsheet
- [ ] Berkas `data/base/` dan generator versi awal (17 Des)
- [ ] Fungsi katalog di `core`: cari, detail produk, produk yang sama
- [ ] Daftar fungsi `core` untuk LLM (19 Des)

**Minggu 2 (20–26 Des)**

*Backend 1*

- [ ] Endpoint katalog (20 Des)
- [ ] Route sesi agen dan *streaming*, bekerja sama dengan LLM (23 Des)
- [ ] Endpoint keranjang (24 Des)
- [ ] Kontrak persetujuan dan pembayaran (24 Des)

*Backend 2*

- [ ] Rumus skor (rating Bayesian, SAW, penalti), voucher, ongkir + tes
- [ ] `optimize_checkout` + tes dari tabel PRD (519 / 495 / 493 ribu)
- [ ] Jebakan demo dan data versi lengkap (24 Des)
- [ ] *Handler tools* urutan 1 dan 2
- [ ] Kunci jawaban evaluasi (26 Des)

**Minggu 3 (27 Des–2 Jan)**

*Backend 1*

- [ ] Persetujuan daftar dan pembayaran, endpoint PIN (29 Des)
- [ ] Pesanan, dompet, profil, alamat (30 Des)
- [ ] *Deploy* ke Vercel + database demo, akun demo stabil (2 Jan)

*Backend 2*

- [ ] *Handler tools* urutan 3 dan 4
- [ ] Endpoint ongkir, voucher, riwayat harga (bersama Backend 1)
- [ ] Skenario demo `stok-termos-habis` dan endpoint reset
- [ ] Bantu LLM menjalankan evaluasi dan memperbaiki *tool* yang sering salah dipakai

**Minggu 4 (3–6 Jan)**

- [ ] Backend 1: README 9 bagian, uji *end-to-end* dari akun demo di server
- [ ] Backend 2: reset dan cek data demo sebelum rekaman video
- [ ] Keduanya: tulis bagian proposal masing-masing (5 Jan)

## Definisi selesai untuk backend dan data

Selain aturan bersama di tab Gambaran project:

- [ ] Setiap fungsi `core` yang menghitung uang punya tes Vitest, termasuk kasus tepi (stok habis, voucher kedaluwarsa, minimal belanja tidak tercapai)
- [ ] Endpoint sesuai kontrak di `packages/contracts` dan sudah dicoba frontend
- [ ] Tidak ada rahasia (kunci API, *connection string*) di kode atau di log
- [ ] `pnpm db:seed` di database kosong menghasilkan data yang sama persis setiap kali dijalankan
- [ ] Endpoint PIN tidak bisa membayar dua kali untuk persetujuan yang sama, dan tidak bisa dipanggil lewat *tool* LLM
