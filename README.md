# TRAVELWAEEE

**Aplikasi booking perjalanan dengan agen AI yang merangkai transportasi, hotel, dan tiket wisata menjadi 3 bundle siap pesan, tetapi selalu meminta persetujuanmu sebelum memesan.**

Karya tim **SOFTWAEEE** untuk **Tech League 2026, kategori Software Development (GDGoC IPB)**, dengan tema *Agentic Era: Human-AI Collaboration in the Digital Economy*.

> Live demo: _(diisi setelah deploy)_ · Video demo: _(diisi)_ · Proposal: _(diisi)_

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

TRAVELWAEEE adalah aplikasi booking perjalanan (transportasi, hotel, tiket wisata) dengan **dua pintu ke fitur yang sama**. Pintu manual adalah halaman cari dan pesan seperti aplikasi travel pada umumnya. Pintu AI adalah agen yang memanggil fungsi yang sama sebagai tool. Pengguna cukup menyebutkan tujuan dan budget, misalnya:

> "Aku mau liburan ke Jogja bareng suami dan 2 anak dari Jakarta, 5–7 Februari. Budget 6 juta, mau nginap dekat Malioboro."

Agen lalu:

- melengkapi kebutuhan yang belum disebut (kota asal, usia anak, perlu hotel atau tidak),
- mencari transportasi dan hotel pada tanggal itu,
- memberi **3 bundle siap pesan** (Hemat, Seimbang, Nyaman) yang semuanya masuk budget dan jadwalnya cocok,
- dan memesan setelah pengguna memilih bundle dan membayar dengan PIN.

Keputusan penting tetap di tangan pengguna: bundle harus disetujui, dan pembayaran dikonfirmasi dengan PIN di luar chat.

**Pengguna:** orang tua yang merencanakan liburan domestik untuk keluarganya (2–6 orang, termasuk anak), dengan budget yang sudah pasti, dan memesan lewat web di laptop.

Semua data di aplikasi ini (jadwal, harga, operator, hotel, ulasan, akun) bersifat **sintetis dan fiktif**, sesuai ketentuan lomba. Nama dan koordinat bandara, stasiun, dan tempat wisata boleh bersumber dari OurAirports dan OpenStreetMap, dengan atribusi.

## Masalah yang diselesaikan

Merencanakan liburan keluarga berarti merangkai beberapa pesanan yang saling bergantung:

- **Pencarian terpisah.** Pesawat, kereta, bus, dan hotel dicari di menu berbeda, dan paket Pesawat + Hotel pun tetap meminta pengguna memilih sendiri setiap komponen.
- **Jadwal harus dicocokkan manual.** Jam tiba harus cocok dengan check-in, jadwal pulang harus setelah check-out, dan jeda transit harus cukup.
- **Total sulit dihitung.** Harga berubah menurut tanggal, jumlah penumpang menentukan jumlah kamar, dan aturan tiket anak berbeda tiap moda.
- **Budget tetap.** Keluarga punya dana yang pasti, tetapi jarang melihat semua kombinasi yang masuk budget sekaligus.

TRAVELWAEEE menangani pencarian, perhitungan, dan pengecekan jadwalnya, lalu menyerahkan keputusan akhir kepada pengguna dengan alasan berbasis angka.

## Fitur utama

| Fitur | Penjelasan |
| --- | --- |
| **Asisten perencana** | Dari satu kalimat, ringkasan perjalanan terisi. Yang kurang ditanyakan maksimal 2 pertanyaan sekaligus, dan pengguna bisa mengubah ringkasan sebelum mencari. |
| **3 bundle siap pesan** | Hemat, Seimbang, dan Nyaman. Semuanya masuk budget, lolos aturan kelayakan jadwal dan kamar, dan punya alasan singkat. |
| **Ubah sebagian bundle** | Permintaan seperti "pulang sore saja" hanya mengganti satu komponen dan menghitung ulang total. |
| **Variasi perjalanan** | Tanpa hotel, hotel saja, satu moda saja, dan sekali jalan memakai mesin bundle yang sama. |
| **Budget tidak cukup** | Agen mengatakannya terus terang dan memberi minimal 2 saran: geser tanggal, ganti moda atau kelas, atau kurangi malam. |
| **Persetujuan dan penahanan** | Bundle tidak masuk checkout tanpa persetujuan. Kursi dan kamar dicek ulang lalu ditahan 15 menit. Bila ada yang habis, agen mencarikan pengganti dan meminta persetujuan ulang. |
| **Pembayaran dengan PIN** | Pembayaran hanya lewat kartu pembayaran terpisah. PIN tidak pernah dikirim ke AI, dan setiap persetujuan hanya bisa dipakai sekali. |
| **Booking manual tanpa AI** | Cari transportasi, cari hotel, rencana perjalanan, data penumpang, bayar, dan e-tiket bisa dipakai tanpa agen. |
| **Jejak kerja agen** | Setiap panggilan tool tampil di layar saat berjalan dan selesai. |
| **Tiket tempat wisata dan itinerary** | Saran tempat wisata per hari yang dekat hotel dan buka di tanggal itu (P1). |
| **Perlindungan dari teks berbahaya** | Teks dari hotel dan ulasan diperlakukan sebagai data, bukan perintah. |

## Cara kerja

Prinsip utamanya: **LLM memilih tool, backend mengeksekusi.**

LLM (Gemini) bertugas memahami permintaan, memecahnya menjadi langkah, dan memilih tool yang tepat. Semua harga, total, dan pengecekan jadwal dihitung oleh kode backend yang sudah diuji. Agen tidak boleh menulis angka yang tidak berasal dari hasil tool.

```mermaid
flowchart LR
    U[Pengguna] -->|tujuan + budget| A[Agen LLM]
    A -->|memilih tool| T[Tools backend]
    T -->|hasil berupa data dan angka| A
    T --> DB[(Database)]
    A -->|3 bundle| P1{Persetujuan bundle}
    P1 -->|setuju| H[Cek ulang dan tahan 15 menit]
    P1 -->|ubah / tolak| A
    H --> P2{Kartu pembayaran + PIN}
    P2 -->|PIN benar| O[Pesanan dan e-tiket]
```

Alur satu sesi perjalanan:

1. **Memahami tujuan.** Pengguna menulis kebutuhannya. Agen mengisi ringkasan perjalanan dan, bila perlu, bertanya maksimal dua hal sekaligus.
2. **Mencari.** Agen memanggil tool pencarian transportasi dan hotel. Backend mengembalikan maksimal 5 kandidat per pencarian.
3. **Menyusun bundle.** Backend menyusun 3 bundle yang masuk budget dan lolos aturan kelayakan. Kalau budget tidak cukup, agen mengatakannya terus terang dan menawarkan saran.
4. **Persetujuan pertama.** Agen berhenti dan menampilkan kartu persetujuan bundle. Tanpa persetujuan, tidak ada yang ditahan.
5. **Penahanan.** Server mengecek ulang kursi, kamar, dan harga, lalu menahannya 15 menit.
6. **Persetujuan kedua (pembayaran).** Pengguna memasukkan PIN di kartu pembayaran, bukan di chat. Server memeriksa PIN, memotong saldo, dan membuat pesanan beserta e-tiket dalam satu transaksi.
7. **Jejak kerja.** Setiap pesan dan panggilan tool disimpan, sehingga langkah agen bisa dilihat ulang di layar dan dipakai untuk evaluasi.

Pengamanan di sisi server:

- Tool yang mengubah data hanya berjalan dengan token persetujuan yang sah: sekali pakai, berlaku 5 menit, dan terikat pada isi yang disetujui.
- Batas 15 langkah per giliran agen.
- Keputusan persetujuan dan konfirmasi PIN bukan tool, maksimal 3 kali salah PIN, dan satu persetujuan tidak bisa membayar dua kali.

## Tech stack

| Bagian | Teknologi |
| --- | --- |
| Frontend | Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, AI SDK UI |
| Backend | Next.js Route Handlers, Zod |
| Database | Postgres di Neon (lokal lewat Docker), Prisma 7 |
| Autentikasi | Better Auth |
| Agen AI | Gemini Flash via Google AI Studio, Vercel AI SDK (`ai`, `@ai-sdk/google`) |
| Pengujian | Vitest (logika), Evalite (evaluasi agen) |
| CI/CD | GitHub Actions (cek), Vercel (deploy) |
| Monorepo | npm workspaces |

## Struktur repositori

```
travelwaeee/
├─ apps/
│  └─ web/              Next.js: halaman (frontend) + app/api (backend)
├─ packages/
│  ├─ contracts/        Skema Zod: bentuk jawaban API, kode error, masukan 8 tool, OpenAPI
│  ├─ core/             Logika murni: pencarian, harga, aturan kelayakan, penyusun bundle, rencana, pembayaran
│  ├─ db/               Skema Prisma, generator data sintetis, seed
│  ├─ agent/            Tools, loop agen, system prompt
│  └─ evals/            Skenario dan evaluasi agen
├─ tests/               Test otomatis, dipisah menurut bagian yang diuji
├─ templates/           Contoh awal route, tool, dan test
└─ scripts/             Pembuat peta kode
```

Dokumen: [Docs/PRD.md](./Docs/PRD.md) (masalah, fitur, cakupan), [SPEC.md](./SPEC.md) (perilaku yang diuji dan kriteria selesai), [ARCHITECTURE.md](./ARCHITECTURE.md) (bagaimana), [AGENTS.md](./AGENTS.md) dan [RULE.md](./RULE.md) (cara kerja dan aturan untuk asisten AI), [Docs/MAP.md](./Docs/MAP.md) (peta kode), serta [Docs/API.md](./Docs/API.md) dan [Docs/ERD.md](./Docs/ERD.md) (kontrak endpoint dan tabel), dengan versi OpenAPI di [Docs/openapi.yml](./Docs/openapi.yml).

Arah dependensi hanya satu: `web` memakai semua paket, `agent` memakai `core`, `db`, dan `contracts`, sedangkan `core` tidak bergantung pada paket lain. Dengan begitu, semua rumus harga dan aturan jadwal bisa dites tanpa menjalankan aplikasi atau memanggil AI.

## Prasyarat sistem

- Node.js 22.12 atau lebih baru dan npm
- Git
- Docker, untuk database lokal
- Akun Neon (gratis), hanya untuk database demo
- API key Google AI Studio untuk Gemini

## Environment variables

Salin `.env.example` menjadi `.env`, lalu isi nilainya. **Jangan commit `.env`.**

| Variabel | Keterangan |
| --- | --- |
| `DATABASE_URL` | Alamat Postgres untuk aplikasi. Lokal: isian di `.env.example`; demo: koneksi *pooled* Neon (host berisi `-pooler`) |
| `DIRECT_URL` | Alamat untuk migrasi. Demo: koneksi langsung Neon |
| `BETTER_AUTH_SECRET` | String acak rahasia untuk sesi login |
| `BETTER_AUTH_URL` | Alamat aplikasi, misalnya `http://localhost:3000` |
| `GEMINI_API_KEY` | API key dari Google AI Studio |
| `GEMINI_MODEL` | Nama model Gemini yang dipakai |
| `DEMO_MODE` | `true` untuk mengaktifkan endpoint demo |
| `ADMIN_SECRET` | Kunci rahasia untuk endpoint demo (reset data, skenario) |
| `DEMO_NOW` | Waktu tetap untuk demo, misalnya `2027-01-10T09:00:00+07:00` |

## Menjalankan secara lokal

```bash
git clone <url-repo> travelwaeee
cd travelwaeee
npm install

cp .env.example .env        # lalu isi BETTER_AUTH_SECRET dan GEMINI_*

npm run db:up               # menyalakan Postgres lokal (Docker harus jalan)
npm run db:migrate          # membuat tabel di database
npm run db:seed             # data sintetis dan akun demo (database harus masih kosong)
npm run dev                 # buka http://localhost:3000
```

Perintah lain:

```bash
npm test                    # tes logika dan agen (tanpa memanggil Gemini)
npm run eval                # menyusul: evaluasi agen dengan Gemini (memakai kuota API)
```

## Contoh penggunaan

**Skenario 1: liburan keluarga ke Yogyakarta**

1. Login dengan akun demo orang tua.
2. Buka halaman **Asisten**, lalu tulis: *"Aku mau liburan ke Jogja bareng suami dan 2 anak dari Jakarta, 5–7 Februari. Budget 6 juta, mau nginap dekat Malioboro."*
3. Agen mengisi ringkasan perjalanan dan mungkin bertanya, misalnya usia kedua anak.
4. Agen menampilkan 3 bundle (Hemat, Seimbang, Nyaman) beserta alasannya. Pilih satu, lalu tekan **Setujui** di kartu persetujuan.
5. Penumpang diisi dari traveler tersimpan, dan kursi serta kamar ditahan 15 menit.
6. Masukkan PIN di kartu pembayaran. Pesanan dibuat, e-tiket terbit per item, dan agen mengonfirmasinya.

**Skenario 2: kursi habis saat ditahan**

1. Jalankan skenario demo `kursi-habis` (kursi kereta pergi di bundle Seimbang tinggal 2).
2. Setujui bundle Seimbang.
3. Agen menjelaskan kursi yang kurang, menawarkan kereta pengganti yang jadwalnya tetap cocok, dan meminta persetujuan ulang.

**Skenario 3: pesan sendiri tanpa AI**

1. Cari kereta di halaman **Cari transportasi** dan hotel di halaman **Cari hotel**.
2. Tambahkan keduanya ke rencana perjalanan, isi data penumpang, lalu tekan **Pesan sekarang**.
3. Alurnya sama: persetujuan, penahanan, lalu PIN.

## Akun demo

| Peran | Email | Password | PIN |
| --- | --- | --- | --- |
| Keluarga Rina (4 orang) | `demo1@travelwaee.test` | `demo12345` | `123456` |
| Keluarga Maya (4 orang) | `demo2@travelwaee.test` | `demo12345` | `123456` |
| Keluarga Dewi (4 orang) | `demo3@travelwaee.test` | `demo12345` | `123456` |
| Keluarga Sinta (4 orang) | `demo4@travelwaee.test` | `demo12345` | `123456` |

Saldo dan data akun demo bisa dikembalikan ke keadaan awal lewat endpoint reset demo.

## Lisensi dan ucapan terima kasih

Dirilis dengan lisensi **MIT** _(sesuaikan bila tim memilih lisensi lain)_.

Terima kasih kepada:

- GDGoC IPB sebagai penyelenggara Tech League 2026
- Google AI Studio (Gemini)
- Komunitas open source di balik Next.js, shadcn/ui, Vercel AI SDK, Better Auth, Prisma, Neon, Vitest, dan Evalite

Sumber data lokasi: nama dan koordinat bandara dari [OurAirports](https://ourairports.com/data/) (domain publik), serta stasiun, terminal, dan tempat wisata dari [OpenStreetMap](https://www.openstreetmap.org/copyright) (© kontributor OpenStreetMap, ODbL). Jadwal, harga, operator, hotel, dan ulasan dibuat sendiri dan fiktif.

Alat AI yang dipakai saat pengembangan: Claude Code dan Antigravity.

**Tim SOFTWAEEE**

| Peran | Nama |
| --- | --- |
| Frontend | Arya Putra Pratama |
| Backend 1: data dan transaksi | Delvin Laurens |
| Backend 2: pencarian dan perhitungan | Felix Benedicctus Setiawan |
| LLM | Jeremy Zadrimman Kause |
