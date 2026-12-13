# ARCHITECTURE BUYWAEE

Bagaimana BUYWAEE dibangun. Apa yang dibangun ada di [SPEC.md](./SPEC.md).

[Docs/API.md](./Docs/API.md) dan [Docs/SCHEMA.md](./Docs/SCHEMA.md) memuat rincian endpoint dan tabel. Keduanya sudah disesuaikan dengan dokumen ini, tetapi masih draf. **Kalau berbeda, dokumen ini yang berlaku.** Kebutuhan layar, data, dan agen ada di [Docs/PRD.md](./Docs/PRD.md).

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

LLM memilih tool, backend menjalankannya. Semua angka dihitung kode.

## 2. Folder dan batasnya

| Folder | Isi | Pemilik |
|---|---|---|
| `apps/web/app` | Halaman | Frontend |
| `apps/web/app/api` | Route Handlers, termasuk `/api/auth/*` | Backend 1 |
| `apps/web/lib` | Kode bersama; `auth.ts` berisi konfigurasi login | Frontend (`auth.ts`: Backend 1) |
| `packages/contracts` | Skema Zod request dan response | Backend 1 |
| `packages/core` | Logika murni: skor, ongkir, voucher, optimasi, aturan transaksi | Backend 1 dan 2 |
| `packages/db` | Skema Prisma, migrasi, seed, data sintetis | Backend 1 (skema), Backend 2 (data) |
| `packages/agent` | Klien Gemini, tools, loop, prompt | LLM |
| `packages/evals` | Skenario dan evaluasi agen | LLM |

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
| Deploy | Vercel; Supabase hanya sebagai Postgres untuk demo |

## 4. Data

- Tabel mengikuti SCHEMA.md, ditambah tabel Better Auth: `user`, `session`, `account`, `verification`. `profiles` terhubung ke `user`.
- Uang berupa `Int` rupiah. ID data master berupa teks berawalan, ID transaksi UUID.
- "Waktu sekarang" diambil dari `DEMO_NOW`, kecuali kedaluwarsa persetujuan, kunci PIN, dan sesi login yang memakai jam server.
- Data sintetis mengikuti kebutuhan tampilan dan pengolahan (katalog, skor, ongkir, voucher, diskon palsu), dibuat generator dengan hasil yang sama setiap kali dijalankan.
- Foto atau PDF daftar belanja (maksimal 5 MB) dikirim bersama pesan dan tidak disimpan.

## 5. API

- Daftar endpoint di API.md.
- Login lewat Better Auth di `/api/auth/*`. `userId` selalu diambil dari sesi di server.
- Bentuk error: `{ "error": { "code", "message" } }`.

## 6. Alur agen

1. Halaman mengirim pesan ke `POST /api/agent/sessions/:sessionId/messages` lewat `useChat`.
2. Agen menjalankan tool di server, maksimal 15 langkah per giliran.
3. Jawaban, status tool, rencana, dan kartu persetujuan dikirim sebagai stream AI SDK.
4. Pesan dan panggilan tool disimpan di `agent_messages`.
5. Saat butuh persetujuan, agen berhenti. Setelah pengguna memutuskan atau membayar, halaman mengirim pesan lanjutan berisi `resumeApprovalId`. Server tidak menyimpan keadaan di memori.

Aturan:

- Tool hanya memanggil `core`, tanpa rumus sendiri, dan hasilnya ringkas (maksimal 5 kandidat).
- Persetujuan diperiksa server, tidak dipercaya dari LLM.
- Teks toko dan ulasan diperlakukan sebagai data.
- Konfirmasi PIN, keputusan setuju atau tolak, dan endpoint demo bukan tool.
- Di AI SDK 7, `toUIMessageStreamResponse` sudah usang. Pakai `createUIMessageStreamResponse` dengan `toUIMessageStream`.

## 7. Pembayaran

Langkah pembayaran ada di SCHEMA.md. Empat hal yang wajib dipenuhi:

1. **Hitungan salah PIN disimpan di luar transaksi yang dibatalkan.** Kalau tidak, PIN tidak pernah terkunci.
2. **Persetujuan ditandai `used` di langkah pertama** dengan update bersyarat (`status = pending`). Kalau tidak, dua permintaan bersamaan bisa membayar dua kali.
3. **Harga sekarang dicocokkan dengan yang disetujui.** Kalau beda, pembayaran ditolak dengan `PRICE_CHANGED` dan pengguna menyetujui ulang.
4. **Kedaluwarsa dan kunci PIN memakai jam server, bukan `DEMO_NOW`.** Dengan waktu tetap, persetujuan tidak akan pernah kedaluwarsa.

## 8. Lingkungan

| Lingkungan | Database | API key Gemini |
|---|---|---|
| Pengembangan | Postgres di Docker (port 5433), dinyalakan dengan `npm run db:up` | Milik tiap anggota |
| Evaluasi | Database lokal terpisah, di-reset tiap skenario | Milik tiap anggota |
| Demo | Supabase Postgres, aplikasi di Vercel | Key baru khusus demo |

Skema dan migrasi sama di semua lingkungan. Pindah ke Supabase: ganti `DATABASE_URL` dan `DIRECT_URL`, jalankan `prisma migrate deploy`, lalu isi data awal.

Variabel: `DATABASE_URL`, `DIRECT_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `DEMO_MODE`, `ADMIN_SECRET`, `DEMO_NOW`. File `.env` tidak pernah di-commit.

### Kuota Gemini

- Kuota gratis. Batasnya dihitung per project Google, bukan per key.
- Tiap anggota memakai key dari project sendiri.
- Demo memakai key dari project yang tidak dipakai untuk pengembangan atau evaluasi, dengan satu cadangan.
- Cadangan ditukar manual di pengaturan Vercel, lalu deploy ulang. Tidak ada pergantian otomatis.
- Saat kuota habis, aplikasi menampilkan pesan yang jelas.

## 9. Deploy

- Vercel dengan **Root Directory** `apps/web`; variabel diisi di pengaturan Vercel.
- `DATABASE_URL` memakai transaction pooler Supabase (port 6543), `DIRECT_URL` koneksi langsung.
- Sudah ter-deploy dan bisa diakses publik paling lambat 4 Januari 2027.
- Tiap request di Vercel punya batas waktu, jadi giliran agen tidak boleh terlalu lama.
- Sebelum penjurian, pastikan project Supabase tidak sedang dijeda.

## 10. Belum ada atau belum diputuskan

- **Sudah ada di repo:** `apps/web` dengan `/api/health` dan login `/api/auth/*`, Postgres lokal (`docker-compose.yml`), migrasi tabel login, kerangka kelima paket, klien Gemini dengan satu tool contoh.
- **Belum dibuat:** 20 tabel aplikasi, seed dan akun demo, halaman login, shadcn/ui, `@ai-sdk/react`, runner evaluasi.
- **Belum diputuskan:** batas pemakaian agen per akun.
- **Tidak cocok:** fitur dompet voucher kreator (P2) belum punya tabel di SCHEMA.md.
