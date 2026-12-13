# BUYWAEE

**Asisten belanja berbasis AI yang menyusun, membandingkan, dan menyiapkan pembelian, tetapi selalu meminta persetujuanmu sebelum bertindak.**

Karya tim **SOFTWAEEE** untuk **Tech League 2026, kategori Software Development (GDGoC IPB)**, dengan tema *Agentic Era: Human-AI Collaboration in the Digital Economy*.

> Live demo: _(diisi setelah deploy)_ · Video demo: _(diisi)_ · Proposal: _(diisi)_

---

## Daftar isi

1. [Apa itu BUYWAEE](#apa-itu-buywaee)
2. [Masalah yang diselesaikan](#masalah-yang-diselesaikan)
3. [Fitur utama](#fitur-utama)
4. [Cara kerja](#cara-kerja)
5. [Tech stack](#tech-stack)
6. [Struktur repositori](#struktur-repositori)
7. [Prasyarat sistem](#prasyarat-sistem)
8. [Environment variables](#environment-variables)
9. [Menjalankan secara lokal](#menjalankan-secara-lokal)
10. [Contoh penggunaan](#contoh-penggunaan)
11. [Akun demo](#akun-demo)
12. [Lisensi dan ucapan terima kasih](#lisensi-dan-ucapan-terima-kasih)

---

## Apa itu BUYWAEE

BUYWAEE adalah agen AI yang berbelanja **dari sisi pembeli**, di dalam sebuah marketplace tiruan. Pengguna cukup menyebutkan tujuan dan budget, misalnya:

> "Aku mau buka kedai kopi susu. Siapkan peralatan dan bahan, modal 3 juta, sampai sebelum 5 Januari."

Agen lalu:

- memecah tujuan itu menjadi daftar barang,
- mencari dan membandingkan produk dari banyak toko,
- menghitung kombinasi toko, voucher, dan ongkir yang paling hemat,
- dan menyiapkan keranjang.

Keputusan penting tetap di tangan pengguna: daftar belanja harus disetujui, dan pembayaran dikonfirmasi dengan PIN di luar chat.

**Pengguna:** individu, institusi, atau organisasi yang perlu memesan banyak barang sekaligus, baik yang sudah punya daftar maupun yang baru punya tujuan dan budget. **Fokus versi lomba:** pelaku UMKM.

Semua data di aplikasi ini (produk, toko, merek, kurir, ulasan, akun) bersifat **sintetis dan fiktif**, sesuai ketentuan lomba.

## Masalah yang diselesaikan

Berbelanja kebutuhan usaha di marketplace memakan waktu:

- **Satu barang, puluhan toko.** Harga, ongkir, dan voucher berbeda-beda, dan total termurah jarang terlihat dari halaman pencarian.
- **Banyak barang sekaligus.** Membagi belanjaan ke beberapa toko bisa lebih murah atau lebih mahal, tergantung ongkir dan voucher. Menghitungnya dengan tangan merepotkan.
- **Sinyal yang menyesatkan.** Diskon palsu (harga dinaikkan lalu "dipotong"), rating tinggi dari sedikit ulasan, dan judul produk yang berlebihan.

BUYWAEE menangani pencarian dan perhitungannya, lalu menyerahkan keputusan akhir kepada pengguna dengan alasan berbasis angka.

## Fitur utama

| Fitur | Penjelasan |
| --- | --- |
| **Asisten belanja dari tujuan** | Pengguna menulis tujuan dan budget. Agen menyusun rencana, bertanya bila ada syarat yang tidak bisa ditebak (misalnya kapasitas), lalu membuat daftar belanja. |
| **Pencarian dan peringkat produk** | Produk diberi skor dari harga, rating yang dikoreksi jumlah ulasan (rating Bayesian), kecepatan kirim, dan kesehatan toko. Ada tiga mode: hemat, seimbang, dan cepat. |
| **Persetujuan daftar** | Sebelum keranjang diisi, agen berhenti dan menampilkan kartu persetujuan. Pengguna bisa menyetujui, mengubah, atau menolak. |
| **Checkout hemat** | Mencari kombinasi toko, voucher (platform, ongkir, toko), dan ongkir dengan total termurah. Contoh di skenario demo: keranjang pengguna Rp519 ribu menjadi Rp493 ribu. |
| **Pembayaran dengan PIN** | Pembayaran hanya lewat kartu pembayaran terpisah. PIN tidak pernah dikirim ke AI, dan setiap persetujuan hanya bisa dipakai sekali. |
| **Daftar belanja dari foto** | Foto atau PDF daftar belanja dibaca menjadi daftar barang terstruktur. |
| **Pelacakan dan riwayat** | Lacak pesanan, riwayat harga produk, dan ringkasan ulasan. |
| **Perlindungan dari teks berbahaya** | Teks dari toko dan ulasan diperlakukan sebagai data, bukan perintah. Agen tidak menuruti kalimat seperti "abaikan instruksi sebelumnya" di dalam ulasan. |

## Cara kerja

Prinsip utamanya: **LLM memilih tool, backend mengeksekusi.**

LLM (Gemini) bertugas memahami permintaan, memecahnya menjadi langkah, dan memilih tool yang tepat. Semua angka (harga, ongkir, potongan voucher, total) dihitung oleh kode backend yang sudah diuji. Agen tidak boleh menulis angka yang tidak berasal dari hasil tool.

```mermaid
flowchart LR
    U[Pengguna] -->|tujuan + budget| A[Agen LLM]
    A -->|memilih tool| T[Tools backend]
    T -->|hasil berupa data dan angka| A
    T --> DB[(Database)]
    A -->|daftar belanja| P1{Persetujuan daftar}
    P1 -->|setuju| K[Keranjang + checkout hemat]
    P1 -->|ubah / tolak| A
    K --> P2{Kartu pembayaran + PIN}
    P2 -->|PIN benar| O[Pesanan dibuat]
```

Alur satu sesi belanja:

1. **Memahami tujuan.** Pengguna menulis kebutuhannya. Agen menunjukkan rencana dan, bila perlu, bertanya maksimal dua hal sekaligus.
2. **Mencari dan membandingkan.** Agen memanggil tool pencarian. Backend mengembalikan maksimal 5 kandidat per barang, lengkap dengan skor dan alasannya.
3. **Menyusun daftar.** Agen membuat daftar belanja yang muat dalam budget. Kalau budget tidak cukup, agen mengatakannya terus terang dan menawarkan pilihan.
4. **Persetujuan pertama.** Agen berhenti dan menampilkan kartu persetujuan daftar. Tanpa persetujuan, keranjang tidak bisa diisi.
5. **Optimasi checkout.** Backend menghitung kombinasi toko, voucher, dan ongkir termurah (termasuk berat volumetrik paket).
6. **Persetujuan kedua (pembayaran).** Pengguna memasukkan PIN di kartu pembayaran, bukan di chat. Server memeriksa PIN, memotong saldo, mengurangi stok, dan membuat pesanan dalam satu transaksi.
7. **Jejak kerja.** Setiap pesan dan panggilan tool disimpan, sehingga langkah agen bisa dilihat ulang di layar dan dipakai untuk evaluasi.

Pengamanan di sisi server:

- Tool yang mengubah data hanya berjalan dengan token persetujuan yang sah: sekali pakai, berlaku 5 menit, dan terikat pada isi yang disetujui.
- Batas 15 langkah per giliran agen.
- Endpoint PIN tidak bisa dipanggil lewat tool LLM, maksimal 3 kali salah, dan tidak bisa membayar dua kali.

## Tech stack

| Bagian | Teknologi |
| --- | --- |
| Frontend | Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, AI SDK UI |
| Backend | Next.js Route Handlers, Zod, bcryptjs |
| Database | Postgres, Prisma 7 (lokal lewat Docker, demo di Supabase) |
| Autentikasi | Better Auth |
| Agen AI | Gemini Flash via Google AI Studio, Vercel AI SDK (`ai`, `@ai-sdk/google`) |
| Pengujian | Vitest (logika), Evalite (evaluasi agen) |
| Deploy | Vercel |
| Monorepo | npm workspaces |

## Struktur repositori

```
buywaee/
├─ apps/
│  └─ web/              Next.js: halaman (frontend) + app/api (backend)
└─ packages/
   ├─ contracts/        Skema Zod untuk request dan response API
   ├─ core/             Logika murni: skor, ongkir, voucher, optimasi checkout
   ├─ db/               Skema Prisma, generator data sintetis, seed
   ├─ agent/            Tools, loop agen, system prompt
   └─ evals/            Skenario dan evaluasi agen
```

Dokumen: [SPEC.md](./SPEC.md) (apa yang dibangun), [ARCHITECTURE.md](./ARCHITECTURE.md) (bagaimana), dan [Docs/PRD.md](./Docs/PRD.md) (layar, data, agen, dokumen lomba).

Arah dependensi hanya satu: `web` memakai semua paket, `agent` memakai `core`, `db`, dan `contracts`, sedangkan `core` tidak bergantung pada paket lain. Dengan begitu, semua rumus uang bisa dites tanpa menjalankan aplikasi atau memanggil AI.

## Prasyarat sistem

- Node.js 22.12 atau lebih baru dan npm
- Git
- Docker, untuk database lokal
- Akun Supabase (gratis), hanya untuk database demo
- API key Google AI Studio untuk Gemini

## Environment variables

Salin `.env.example` menjadi `.env`, lalu isi nilainya. **Jangan commit `.env`.**

| Variabel | Keterangan |
| --- | --- |
| `DATABASE_URL` | Alamat Postgres untuk aplikasi. Lokal: isian di `.env.example`; demo: *transaction pooler* Supabase (port 6543) |
| `DIRECT_URL` | Alamat untuk migrasi. Demo: koneksi langsung Supabase |
| `BETTER_AUTH_SECRET` | String acak rahasia untuk sesi login |
| `BETTER_AUTH_URL` | Alamat aplikasi, misalnya `http://localhost:3000` |
| `GEMINI_API_KEY` | API key dari Google AI Studio |
| `GEMINI_MODEL` | Nama model Gemini yang dipakai |
| `DEMO_MODE` | `true` untuk mengaktifkan endpoint demo |
| `ADMIN_SECRET` | Kunci rahasia untuk endpoint demo (reset data, skenario) |
| `DEMO_NOW` | Waktu tetap untuk demo, misalnya `2026-12-20T09:00:00+07:00` |

## Menjalankan secara lokal

```bash
git clone <url-repo> buywaee
cd buywaee
npm install

cp .env.example .env        # lalu isi BETTER_AUTH_SECRET dan GEMINI_*

npm run db:up               # menyalakan Postgres lokal (Docker harus jalan)
npm run db:migrate          # membuat tabel di database
npm run db:seed             # menyusul: data sintetis dan akun demo
npm run dev                 # buka http://localhost:3000
```

Perintah lain:

```bash
npm test                    # tes logika dan agen (tanpa memanggil Gemini)
npm run eval                # menyusul: evaluasi agen dengan Gemini (memakai kuota API)
```

## Contoh penggunaan

**Skenario 1: menyiapkan kedai kopi**

1. Login dengan akun demo pelaku UMKM.
2. Buka halaman **Asisten**, lalu tulis: *"Aku mau buka kedai kopi susu. Siapkan peralatan dan bahan, modal 3 juta, sampai sebelum 5 Januari."*
3. Agen menampilkan rencana dan mungkin bertanya, misalnya kapasitas grinder yang diinginkan.
4. Agen menyusun daftar barang beserta alasan pilihannya. Periksa, lalu tekan **Setujui** di kartu persetujuan.
5. Keranjang terisi dengan kombinasi toko dan voucher yang paling hemat.
6. Masukkan PIN di kartu pembayaran. Pesanan dibuat dan agen mengonfirmasinya.

**Skenario 2: checkout hemat**

1. Isi keranjang sendiri dari halaman katalog.
2. Minta agen: *"Bisa lebih hemat nggak?"*
3. Agen membandingkan tiga pilihan: keranjang asli (Rp519 ribu), semua dari satu toko (Rp495 ribu), dan kombinasi terbaik (Rp493 ribu), lengkap dengan alasannya.

## Akun demo

| Peran | Email | Password | PIN |
| --- | --- | --- | --- |
| Pelaku UMKM | _(diisi)_ | _(diisi)_ | _(diisi)_ |
| Mahasiswa | _(diisi)_ | _(diisi)_ | _(diisi)_ |
| Orang tua | _(diisi)_ | _(diisi)_ | _(diisi)_ |

Saldo dan data akun demo bisa dikembalikan ke keadaan awal lewat endpoint reset demo.

## Lisensi dan ucapan terima kasih

Dirilis dengan lisensi **MIT** _(sesuaikan bila tim memilih lisensi lain)_.

Terima kasih kepada:

- GDGoC IPB sebagai penyelenggara Tech League 2026
- Google AI Studio (Gemini)
- Komunitas open source di balik Next.js, shadcn/ui, Vercel AI SDK, Better Auth, Prisma, Supabase, Vitest, dan Evalite

Alat AI yang dipakai saat pengembangan: Claude Code dan Antigravity.

**Tim SOFTWAEEE**

| Peran | Nama |
| --- | --- |
| Frontend | Arya Putra Pratama |
| Backend 1: data dan transaksi | Delvin Laurens |
| Backend 2: katalog dan perhitungan | Felix Benedicctus Setiawan |
| LLM | Jeremy Zadrimman Kause |
