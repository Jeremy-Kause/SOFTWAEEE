# TRAVELWAEEE

**Agen AI yang menyusun 1 bundle liburan keluarga (transportasi, hotel, dan tiket wisata), lalu menjaganya sampai pulang. Kalau satu pesanan terganggu, agen menyiapkan perbaikannya untuk disetujui keluarga.**

Karya tim **SOFTWAEEE** untuk **Tech League 2026, kategori Software Development (GDGoC IPB)**, dengan tema *Agentic Era: Human-AI Collaboration in the Digital Economy*.

> Live demo: _(diisi menjelang pengumpulan)_ · Video demo: _(diisi)_ · Proposal: _(diisi)_

> **Masih dibangun.** README ini menjelaskan produk yang dituju. Bagian yang sudah berjalan tercatat di [ARCHITECTURE.md](./ARCHITECTURE.md) bagian 11.

---

## Daftar isi

1. [Apa itu TRAVELWAEEE](#apa-itu-travelwaeee)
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

## Apa itu TRAVELWAEEE

Pengguna cukup menulis kebutuhannya sekali, misalnya:

> "Aku mau liburan ke Jogja bareng suami dan 2 anak dari Jakarta naik kereta, 5–7 Februari. Budget 6 juta, mau nginap dekat Malioboro."

Agen bekerja di dua waktu:

- **Saat merencanakan:** menanyakan hal penting yang belum disebut, lalu memberi **1 bundle** yang jadwalnya cocok dan masuk budget.
- **Saat ada gangguan:** menunjukkan pesanan mana yang ikut terdampak, lalu memberi 1 rekomendasi perbaikan dan sampai 2 alternatif beserta selisih biayanya.

Keputusan tetap di tangan keluarga. Tidak ada pesanan yang dibayar, diubah, atau dibatalkan sebelum disetujui dengan PIN, dan PIN tidak pernah lewat percakapan.

**Pengguna:** pelancong solo maupun orang tua yang mengatur liburan dalam negeri untuk 1–6 orang, termasuk anak, lewat web di laptop. Tujuannya satu kota atau beberapa kota sekaligus, di antara 18 kota besar dari Banda Aceh sampai Jayapura.

Semua jadwal, harga, ketersediaan, rating, akun, dan pembayaran di aplikasi ini adalah **data contoh dan simulasi**, sesuai ketentuan lomba. Nama maskapai, kereta, bus, hotel, dan tempat wisata memakai nama sungguhan supaya mudah dikenali, tetapi aplikasi ini tidak terhubung atau bekerja sama dengan mereka.

## Masalah yang diselesaikan

Kereta, hotel, dan tiket wisata saling bergantung, tetapi keluarga harus mencarinya satu per satu dan mencocokkan jadwalnya sendiri. Setelah semuanya dipesan, satu gangguan bisa merusak seluruh rencana. Uang tiket memang kembali, tetapi keluarga masih harus mencari pengganti dengan cepat, mengecek pesanan lain, dan menghitung ulang biayanya.

TRAVELWAEEE menyimpan semua pesanan sebagai satu rencana yang saling terhubung, sehingga dampak satu gangguan bisa langsung diketahui dan diperbaiki. Latar belakang lengkapnya ada di [Docs/PRD.md](./Docs/PRD.md).

## Fitur utama

| Fitur | Penjelasan |
| --- | --- |
| **Rencana sekali jalan** | Dari satu permintaan, agen memberi 1 bundle berisi transportasi pergi dan pulang, hotel, dan tiket wisata. Bundle bisa diubah, misalnya "pulangnya sore saja". |
| **Perjalanan Saya** | Bundle yang sudah dibayar tampil sebagai satu rencana berurutan, dengan status setiap pesanan. |
| **Penjaga rencana** | Kereta batal atau terlambat bisa disimulasikan. Semua pesanan yang terdampak ditandai beserta alasannya. |
| **Perbaikan rencana** | 1 rekomendasi dan sampai 2 alternatif, dengan jadwal yang cocok dan selisih biaya yang benar. Kursinya ditahan 15 menit. |
| **Persetujuan dan pembaruan** | Pengguna memeriksa isi atau rencana sebelum dan sesudah, lalu mengonfirmasi dengan PIN. Semua perubahan tercatat. |
| **Akun demo** | Masuk tanpa mendaftar, dengan saldo simulasi dan satu rencana yang sudah lunas. |
| **Cari dan pesan** | Transportasi, hotel, dan tiket wisata bisa dipesan sendiri tanpa agen. |
| **Langkah kerja agen** | Setiap hal yang sedang dicek dan dicari agen tampil di layar. |

## Cara kerja

Prinsip utamanya: **LLM memilih tool, backend menjalankannya.** Gemini memahami permintaan dan memilih tool. Harga, total, dampak, dan jadwal dihitung kode backend, jadi agen tidak menulis angka yang bukan dari hasil tool.

```mermaid
flowchart LR
    A[Tulis kebutuhan<br/>keluarga] --> B[Susun 1 bundle<br/>agen AI]
    B --> C[Setuju dan bayar<br/>keluarga, dengan PIN]
    C --> D[(Rencana disimpan<br/>dan dijaga sistem)]
    D -->|ada gangguan| E[Cek dampak dan<br/>susun perbaikan<br/>agen AI]
    E --> F{Disetujui?<br/>keluarga}
    F -->|minta ubah| E
    F -->|ya, dengan PIN| G[Perbarui pesanan<br/>sistem]
    G -->|rencana baru tetap dijaga| D
```

Pengamanan di sisi server:

- Membayar, menyetujui, menolak, dan mengembalikan dana bukan tool agen. Semuanya hanya lewat tombol di layar.
- Kalau harga atau isi berubah, persetujuan lama tidak berlaku.
- Semua perubahan berhasil bersama atau batal bersama, dan dua klik tidak membayar dua kali.
- Salah PIN 3 kali mengunci akun 15 menit.
- Agen dibatasi 15 langkah per giliran.
- Teks dari hotel dan tempat wisata diperlakukan sebagai data, bukan perintah.

## Tech stack

| Bagian | Teknologi |
| --- | --- |
| Frontend | Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, AI SDK UI |
| Backend | Next.js Route Handlers, Zod |
| Database | Postgres di Neon, Prisma 7 |
| Autentikasi | Better Auth |
| Agen AI | Gemini Flash via Google AI Studio, Vercel AI SDK (`ai`, `@ai-sdk/google`) |
| Pengujian | Vitest |
| CI/CD | GitHub Actions (cek), Vercel (deploy) |
| Monorepo | npm workspaces |

## Struktur repositori

```
travelwaeee/
├─ apps/
│  └─ web/              Next.js: halaman (frontend) + app/api (backend)
├─ packages/
│  ├─ contracts/        Skema Zod: bentuk jawaban API, kode error, masukan 8 tool, OpenAPI
│  ├─ core/             Logika bisnis: pencarian, harga, bundle, penjaga, perbaikan, rencana, pembayaran
│  ├─ db/               Skema Prisma, generator data sintetis, seed
│  ├─ agent/            Tools, loop agen, system prompt
│  └─ evals/            Skenario dan evaluasi agen
├─ tests/               Test otomatis, dipisah menurut bagian yang diuji
├─ templates/           Contoh awal route, tool, dan test
└─ scripts/             Pembuat peta kode dan openapi.yml
```

Dokumen: [Docs/PRD.md](./Docs/PRD.md) (masalah, fitur, cakupan), [SPEC.md](./SPEC.md) (perilaku yang diuji dan kriteria selesai), [ARCHITECTURE.md](./ARCHITECTURE.md) (bagaimana), [AGENTS.md](./AGENTS.md) dan [RULE.md](./RULE.md) (cara kerja dan aturan untuk asisten AI), [Docs/MAP.md](./Docs/MAP.md) (peta kode), serta [Docs/API.md](./Docs/API.md) dan [Docs/ERD.md](./Docs/ERD.md) (kontrak endpoint dan tabel), dengan versi OpenAPI di [Docs/openapi.yml](./Docs/openapi.yml).

Arah dependensi hanya satu: `web` memakai semua paket, `agent` memakai `core`, `db`, dan `contracts`, sedangkan `core` hanya memakai `db` dan `contracts`. Hitungan ditulis terpisah dari query, jadi rumus harga dan aturan jadwal bisa dites tanpa database atau AI.

## Prasyarat sistem

- Node.js 22.12 atau lebih baru dan npm
- Git
- Akun Neon (gratis), untuk database
- API key Google AI Studio untuk Gemini

## Environment variables

Salin `.env.example` menjadi `.env`, lalu isi nilainya. **Jangan commit `.env`.**

| Variabel | Keterangan |
| --- | --- |
| `DATABASE_URL` | Alamat Postgres untuk aplikasi. Koneksi *pooled* Neon (host berisi `-pooler`) |
| `DIRECT_URL` | Alamat untuk migrasi: koneksi langsung Neon (tanpa `-pooler`) |
| `BETTER_AUTH_SECRET` | String acak rahasia untuk sesi login |
| `BETTER_AUTH_URL` | Alamat aplikasi, misalnya `http://localhost:3000` |
| `GEMINI_API_KEY` | API key dari Google AI Studio |
| `GEMINI_MODEL` | Nama model Gemini yang dipakai |
| `DEMO_MODE` | `true` untuk mengaktifkan endpoint demo |
| `DEMO_NOW` | Waktu tetap untuk demo, misalnya `2027-01-10T09:00:00+07:00` |

## Menjalankan secara lokal

```bash
git clone <url-repo> travelwaeee
cd travelwaeee
npm install

cp .env.example .env        # lalu isi DATABASE_URL, DIRECT_URL, BETTER_AUTH_SECRET, GEMINI_*

npm run db:migrate          # membuat tabel di database Neon
npm run db:seed             # katalog dan akun demo; di database yang sudah berisi hanya menambah katalog
npm run dev                 # buka http://localhost:3000
```

Perintah lain:

```bash
npm test                    # semua test (tanpa memanggil Gemini)
npm run check               # test, cek tipe, dan lint
npm run build               # build produksi
```

## Contoh penggunaan

**Skenario 1: pesan 1 bundle**

1. Masuk dengan akun demo.
2. Tulis di kolom halaman depan atau di menu **Asisten AI**: *"Aku mau liburan ke Jogja bareng suami dan 2 anak dari Jakarta naik kereta, 5–7 Februari. Budget 6 juta, mau nginap dekat Malioboro."*
3. Jawab pertanyaan agen, misalnya usia kedua anak.
4. Periksa bundle dan totalnya. Setujui, atau minta perubahan seperti "pulangnya sore saja".
5. Di halaman **Konfirmasi**, isi data penumpang dan PIN. Bundle dan tiketnya lalu muncul di **Perjalanan saya**.

**Skenario 2: kereta pergi dibatalkan**

1. Buka rencana yang sudah lunas di **Perjalanan saya**. Di bagian **Simulasi gangguan**, pilih transportasinya, lalu tekan **Dibatalkan**.
2. Lihat pesanan mana yang aman dan mana yang terdampak.
3. Di halaman **Perbaikan**, bandingkan rekomendasi dan alternatif dari agen. Bisa juga minta perubahan seperti "jangan naik bus".
4. Pilih satu, periksa rencana sebelum dan sesudah, lalu konfirmasi dengan PIN.

**Skenario 3: pesan sendiri tanpa agen**

1. Buka menu **Katalog**. Pilih kereta, pesawat, atau bus untuk pergi dan pulang, lalu hotel dan tiket wisata. Boleh juga hanya salah satunya.
2. Lanjutkan ke **Konfirmasi**, isi data penumpang, lalu bayar dengan PIN.

## Akun demo

| Peran | Email | Password | PIN |
| --- | --- | --- | --- |
| Keluarga Rina (4 orang) | `demo1@travelwaee.test` | `demo12345` | `123456` |
| Keluarga Maya (4 orang) | `demo2@travelwaee.test` | `demo12345` | `123456` |
| Keluarga Dewi (4 orang) | `demo3@travelwaee.test` | `demo12345` | `123456` |
| Keluarga Sinta (4 orang) | `demo4@travelwaee.test` | `demo12345` | `123456` |

Saldo dan data akun demo bisa dikembalikan ke keadaan awal lewat tombol untuk mengulang demo.

## Lisensi dan ucapan terima kasih

Dirilis dengan lisensi **Apache 2.0**, lihat [LICENSE](./LICENSE).

Terima kasih kepada:

- GDGoC IPB sebagai penyelenggara Tech League 2026
- Google AI Studio (Gemini)
- Komunitas open source di balik Next.js, shadcn/ui, Vercel AI SDK, Better Auth, Prisma, Neon, dan Vitest

Nama, rute, dan lokasi bandara, stasiun, maskapai, kereta, bus, hotel, dan tempat wisata berasal dari sumber terbuka, terutama [Wikipedia](https://id.wikipedia.org) dan [Wikivoyage](https://en.wikivoyage.org) (CC BY-SA). Daftar lengkapnya ada di [Docs/ERD.md](./Docs/ERD.md#sumber-data). Jadwal, harga, ketersediaan, dan rating dibuat sendiri.

Alat AI yang dipakai saat pengembangan: Claude Code dan Antigravity.

**Tim SOFTWAEEE**

| Peran | Nama |
| --- | --- |
| Frontend | Arya Putra Pratama |
| Backend 1: endpoint, rencana, pembayaran, dan deploy | Delvin Laurens |
| Backend 2: data, pencarian, bundle, dan perbaikan | Felix Benedicctus Setiawan |
| LLM | Jeremy Zadrimman Kause |
