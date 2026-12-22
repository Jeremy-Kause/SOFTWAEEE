# ARCHITECTURE TRAVELWAEEE

Bagaimana TRAVELWAEEE dibangun. Apa yang dibangun ada di [Docs/PRD.md](./Docs/PRD.md) dan [SPEC.md](./SPEC.md).

> Beberapa bagian masih mengikuti PRD 17 Desember, misalnya 3 bundle. Yang belum selaras tercatat di [SPEC.md](./SPEC.md) bagian 8; untuk hal itu PRD baru yang berlaku.

[Docs/API.md](./Docs/API.md), [Docs/SCHEMA.md](./Docs/SCHEMA.md), dan [Docs/DATA.md](./Docs/DATA.md) memuat rincian endpoint, tabel, dan data. Ketiganya sudah disesuaikan dengan dokumen ini, tetapi masih draf. **Kalau berbeda, dokumen ini yang berlaku.**

## 1. Gambaran sistem

```mermaid
flowchart LR
    B[Halaman di browser] -->|hanya HTTP| A[apps/web/app/api]
    A --> AG[packages/agent]
    A --> C[packages/core]
    AG -->|tools| C
    AG --> G[Gemini Flash]
    A --> D[packages/db]
    AG --> D
    D --> P[(Postgres)]
```

LLM memilih tool, backend menjalankannya. Semua harga, total, dan pengecekan jadwal dihitung kode. Halaman booking manual dan tool agen memanggil fungsi `core` yang sama, jadi tidak ada jalur pemesanan khusus untuk agen.

## 2. Folder dan batasnya

| Folder | Isi | Pemilik |
|---|---|---|
| `apps/web/app` | Halaman | Frontend |
| `apps/web/app/api` | Route Handlers, termasuk `/api/auth/*` | Backend 1 |
| `apps/web/lib` | Kode bersama; `auth.ts` berisi konfigurasi login | Frontend (`auth.ts`: Backend 1) |
| `packages/contracts` | Skema Zod: bentuk jawaban, kode error, masukan 19 tool | Backend 1 |
| `packages/core` | Logika murni: pencarian, harga, aturan kelayakan, penyusun bundle, rencana, penahanan, pembayaran | Backend 1 dan 2 |
| `packages/db` | Skema Prisma, migrasi, seed, data sintetis | Backend 1 (skema), Backend 2 (data) |
| `packages/agent` | Klien Gemini, tools, loop, prompt | LLM |
| `packages/evals` | Skenario dan evaluasi agen | LLM |
| `tests` | Test otomatis, dipisah menurut bagian yang diuji ([tests/README.md](./tests/README.md)) | Pemilik kode yang diuji |

Isi `packages/core/src`:

| Modul | Tanggung jawab | Pemilik |
|---|---|---|
| `locations` | Cari kota, simpul, dan area; jarak dan waktu tempuh dari koordinat | Backend 2 |
| `routes` | Cari pesawat, kereta, bus; rangkai transit dari dua perjalanan langsung | Backend 2 |
| `hotels` | Cari hotel yang tersedia di semua malam; jumlah kamar dari kapasitas | Backend 2 |
| `attractions` | Cari tempat wisata yang buka dan kuotanya cukup (P1) | Backend 2 |
| `pricing` | Tipe penumpang dari tanggal lahir, harga transportasi, hotel, dan wisata, total rencana | Backend 2 |
| `feasibility` | Aturan kelayakan jadwal dan catatan jadwal | Backend 2 |
| `scoring` | Rating terkoreksi dan skor Hemat, Seimbang, Nyaman | Backend 2 |
| `bundles` | Susun 3 bundle, ganti satu komponen, cari pengganti saat kursi atau kamar habis | Backend 2 |
| `plans` | Rencana perjalanan, item, dan penumpang | Backend 1 |
| `approvals` | Persetujuan bundle dan pembayaran | Backend 1 |
| `checkout` | Penahanan, pelepasan tahanan yang lewat, pembayaran dengan PIN | Backend 1 |
| `wallet` | Saldo dan pengecekan kecukupan | Backend 1 |
| `bookings` | Pesanan dan e-tiket | Backend 1 |
| `clock.ts` | Waktu "sekarang" (`DEMO_NOW`) dan jam server | Backend 1 |

- Halaman hanya mengambil data lewat `/api`. Halaman tidak menjalankan tool dan tidak mengimpor `db` atau `agent`; `contracts` boleh.
- Route tipis: baca request, validasi dengan Zod, panggil `core` atau `agent`, kirim jawaban.
- `core` tidak bergantung pada paket lain.

## 3. Teknologi

| Bagian | Pilihan |
|---|---|
| Web | Next.js 16 (App Router), TypeScript, Tailwind CSS 4, shadcn/ui |
| Runtime | Node.js 22.12 atau lebih baru, npm workspaces |
| Database | Postgres, Prisma 7 (versi 8 masih uji coba) |
| Login | Better Auth |
| Agen | Vercel AI SDK 7 (`ai`, `@ai-sdk/google`), `@ai-sdk/react` di halaman |
| Model | Gemini Flash, nama persisnya di `GEMINI_MODEL` |
| Validasi dan tes | Zod 4, Vitest |
| Deploy | Vercel; Neon sebagai Postgres untuk demo |

## 4. Data

- Tabel mengikuti SCHEMA.md dan `packages/db/prisma/schema.prisma`: 28 tabel aplikasi ditambah tabel Better Auth (`user`, `session`, `account`, `verification`). `profiles` terhubung ke `user`.
- Uang berupa `Int` rupiah. ID data master berupa teks berawalan, ID transaksi UUID.
- Waktu disimpan UTC. Jam lokal jadwal dan check-in dibaca bersama zona waktu kota (WIB, WITA); durasi dihitung dari selisih UTC.
- "Waktu sekarang" diambil dari `DEMO_NOW`, kecuali kedaluwarsa persetujuan, batas penahanan, kunci PIN, dan sesi login yang memakai jam server.
- Data sintetis mengikuti [DATA.md](./Docs/DATA.md): operator dan hotel fiktif, jadwal dan harga dibuat generator dengan seed tetap dan hasil yang sama setiap kali dijalankan. Koordinat bandara, stasiun, dan tempat wisata boleh dari OurAirports dan OpenStreetMap dengan atribusi. Tidak ada scraping dari Traveloka atau situs travel lain.
- Nomor identitas (NIK, paspor) tidak disimpan.

## 5. API

- Daftar endpoint di API.md. Semua endpoint menjawab `{ status, message, data }`; kegagalan memakai `status: "error"` dengan `data.code`. Pengecualiannya hanya stream pesan agen.
- Login lewat Better Auth di `/api/auth/*`. `userId` selalu diambil dari sesi di server.
- Skema Zod untuk jawaban, kode error, dan masukan tool ada di `packages/contracts`.

## 6. Alur agen

1. Halaman mengirim pesan ke `POST /api/agent/sessions/:sessionId/messages` lewat `useChat`.
2. Agen menjalankan tool di server, maksimal 15 langkah per giliran.
3. Jawaban, status tool, ringkasan perjalanan, bundle, dan kartu persetujuan dikirim sebagai stream AI SDK (`text`, `tool-<nama>`, `data-brief`, `data-bundles`, `data-approval`).
4. Pesan dan panggilan tool disimpan di `agent_messages`.
5. Saat butuh persetujuan (`request_plan_approval`, `request_payment`), agen berhenti. Setelah pengguna memutuskan atau membayar, halaman mengirim pesan lanjutan berisi `resume: { approvalId }`. Server tidak menyimpan keadaan di memori.

Aturan:

- Tool hanya memanggil `core`, tanpa rumus sendiri, dan hasilnya ringkas (maksimal 5 kandidat).
- Persetujuan diperiksa server, tidak dipercaya dari LLM.
- Teks hotel, tempat wisata, dan ulasan diperlakukan sebagai data.
- Keputusan persetujuan, konfirmasi PIN, dan endpoint demo bukan tool.
- Di AI SDK 7, `toUIMessageStreamResponse` sudah usang. Pakai `createUIMessageStreamResponse` dengan `toUIMessageStream`.

## 7. Persetujuan, penahanan, dan pembayaran

Langkah rinci ada di SCHEMA.md. Lima hal yang wajib dipenuhi:

1. **Hitungan salah PIN disimpan di luar transaksi yang dibatalkan.** Kalau tidak, PIN tidak pernah terkunci.
2. **Persetujuan ditandai `used` di langkah pertama** dengan update bersyarat (`status` sesuai tahap). Kalau tidak, dua permintaan bersamaan bisa menahan atau membayar dua kali.
3. **Harga sekarang dicocokkan dengan yang disetujui.** Kalau beda, ditolak dengan `PRICE_CHANGED` dan pengguna menyetujui ulang.
4. **Stok dikurangi dengan update bersyarat saat penahanan** (`... where seatsLeft >= n`). Kalau tidak, dua pengguna bisa menahan kursi terakhir yang sama.
5. **Kedaluwarsa persetujuan, batas penahanan, dan kunci PIN memakai jam server, bukan `DEMO_NOW`.** Dengan waktu tetap, semuanya tidak akan pernah kedaluwarsa.

## 8. Lingkungan

| Lingkungan | Database | API key Gemini |
|---|---|---|
| Pengembangan | Postgres di Docker (port 5433), dinyalakan dengan `npm run db:up` | Milik tiap anggota |
| Evaluasi | Database lokal terpisah, di-reset tiap skenario | Milik tiap anggota |
| Demo | Neon Postgres, aplikasi di Vercel | Key baru khusus demo |

Skema dan migrasi sama di semua lingkungan. Pindah ke Neon: isi `DATABASE_URL` dengan koneksi *pooled* (host berisi `-pooler`) dan `DIRECT_URL` dengan koneksi langsung, keduanya dengan `sslmode=require`. Lalu jalankan `prisma migrate deploy` dan isi data awal. Aplikasi memakai `DATABASE_URL`; migrasi memakai `DIRECT_URL`.

Variabel: `DATABASE_URL`, `DIRECT_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `DEMO_MODE`, `ADMIN_SECRET`, `DEMO_NOW`. File `.env` tidak pernah di-commit.

### Kuota Gemini

- Kuota gratis. Batasnya dihitung per project Google, bukan per key.
- Tiap anggota memakai key dari project sendiri.
- Demo memakai key dari project yang tidak dipakai untuk pengembangan atau evaluasi, dengan satu cadangan.
- Cadangan ditukar manual di pengaturan Vercel, lalu deploy ulang. Tidak ada pergantian otomatis.
- Saat kuota habis, aplikasi menampilkan pesan yang jelas.

## 9. CI/CD dan deploy

| Tahap | Yang jalan | Diatur di |
|---|---|---|
| Sebelum commit | `npm run check`: test (termasuk kontrak API dan peta kode), cek tipe, lint | `.githooks/pre-commit` |
| Pull request dan `main` | `npm run check` dan `npm run build` | `.github/workflows/ci.yml` |
| `main` berubah | Deploy otomatis oleh Vercel yang terhubung ke repo GitHub | Pengaturan Vercel |

- Migrasi database Neon tidak ikut otomatis; jalankan seperti di bagian 8 sebelum merge yang mengubah skema.
- Vercel dengan **Root Directory** `apps/web`; variabel diisi di pengaturan Vercel.
- `DATABASE_URL` memakai koneksi pooled Neon, `DIRECT_URL` koneksi langsung.
- Alur utama sudah berjalan di aplikasi ter-deploy paling lambat 2 Januari 2027, dan aplikasi bisa diakses dengan akun demo sampai 19 Januari 2027.
- Tiap request di Vercel punya batas waktu, jadi giliran agen tidak boleh terlalu lama. Target dari "Cari" sampai 3 bundle tampil adalah 30 detik.
- Compute Neon bisa tertidur kalau lama tidak dipakai, sehingga koneksi pertama lebih lambat. Buka aplikasi sekali sebelum merekam video dan sebelum penjurian, dan periksa batas paket Neon yang dipakai.

## 10. Belum ada atau belum diputuskan

- **Sudah ada di repo:** `apps/web` dengan `/api/health` (memeriksa database) dan login `/api/auth/*`, Postgres lokal (`docker-compose.yml`), skema 28 tabel aplikasi dan 4 tabel login beserta migrasinya, kontrak API dan skema Zod 19 tool di `packages/contracts`, kerangka kelima paket, klien Gemini dengan satu tool contoh.
- **Belum dibuat:** seed dan akun demo, generator data sintetis, fungsi `core`, 19 tool agen, endpoint selain `/api/health`, halaman login, shadcn/ui, `@ai-sdk/react`, runner evaluasi.
- **Belum diputuskan:**
  - Batas pemakaian agen per akun.
  - Batas jeda transit minimum, dan aturan kelayakan mana yang membuang kombinasi (pelanggaran) atau hanya menjadi catatan jadwal (Backend 2, di `feasibility`).
  - Cara melepas tahanan yang lewat. Usulan: `releaseExpiredHolds()` dipanggil saat pencarian, penahanan, dan pembayaran, tanpa cron.
  - Skema Zod untuk bentuk jawaban (Plan, hasil pencarian) di `packages/contracts`; sementara bentuknya hanya ada di API.md.
