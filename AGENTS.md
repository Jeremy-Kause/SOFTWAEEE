# AGENTS.md

Pintu masuk untuk asisten AI (Claude Code dan Antigravity) di repo TRAVELWAEEE.

**Baca [RULE.md](./RULE.md) sebelum mengubah apa pun.** Yang paling penting: AI tidak melakukan commit, push, atau membuat pull request. Itu tugas pengguna.

TRAVELWAEEE menyusun 1 bundle liburan keluarga (transportasi, hotel, tiket wisata), lalu menjaganya sampai pulang. Kalau satu pesanan terganggu, agen menyiapkan perbaikan untuk disetujui keluarga.

## Dokumen

| Dokumen | Isi | Baca saat |
|---|---|---|
| [RULE.md](./RULE.md) | Yang wajib dan yang dilarang | Selalu |
| [Docs/PRD.md](./Docs/PRD.md) | Masalah, fitur, cakupan | Mulai mengerjakan fitur |
| [SPEC.md](./SPEC.md) | Perilaku yang diuji, angka tetap, kriteria selesai | Mulai mengerjakan fitur |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Folder, teknologi, alur agen, pembayaran, deploy | Mulai mengerjakan fitur |
| [Docs/MAP.md](./Docs/MAP.md) | Komponen, hook, dan fungsi yang sudah ada | Sebelum menambah kode |
| [tests/README.md](./tests/README.md) | Letak dan format test | Sebelum menulis test |
| [Docs/API.md](./Docs/API.md), [SCHEMA.md](./Docs/SCHEMA.md), [DATA.md](./Docs/DATA.md) | Rincian endpoint, tabel, dan data (draf) | Menyentuh bagian itu |
| [Docs/BACKLOG.md](./Docs/BACKLOG.md) | Tugas dan jadwal | Memilih tugas |
| [apps/web/AGENTS.md](./apps/web/AGENTS.md) | Catatan Next.js versi ini | Sebelum mengubah `apps/web` |
| `node_modules/ai/docs` | AI SDK versi yang terpasang | Sebelum mengubah `packages/agent` |

Kalau isinya berbeda, yang berlaku berurutan: PRD, SPEC, ARCHITECTURE, lalu dokumen lain. Yang belum selaras dengan PRD dicatat di SPEC bagian 8.

## Peran dan folder

| Peran | Folder |
|---|---|
| Frontend | `apps/web/app` (kecuali `api`), `apps/web/components`, `apps/web/hooks`, `apps/web/lib` (kecuali bagian login) |
| Backend 1 | `apps/web/app/api`, bagian login (`apps/web/lib/auth.ts`), `packages/contracts`, `packages/db/prisma`, `packages/db/scripts/seed.ts`, `packages/core/src/{plans,approvals,checkout,wallet,bookings,clock.ts}` |
| Backend 2 | `packages/db/data`, `packages/db/scripts/generate.ts`, `packages/core/src/{locations,routes,hotels,attractions,pricing,feasibility,scoring,bundles}` |
| LLM | `packages/agent`, `packages/evals` |

Test di `tests/<area>` mengikuti pemilik kode yang diuji. Untuk mengubah folder peran lain, termasuk `packages/contracts` yang dipakai bersama, **tanya dulu**, lalu sebutkan perubahan itu supaya dicantumkan di deskripsi pull request.

## Alur kerja

1. **Kenali peran pengguna:** cocokkan `git config user.name` dengan tabel tim di [Docs/BACKLOG.md](./Docs/BACKLOG.md). Kalau tidak ada yang cocok, tanya.
2. **Baca dokumen** yang terkait di tabel atas.
3. **Cek yang sudah ada** di [Docs/MAP.md](./Docs/MAP.md), lalu cari di kode. Pakai atau perluas sebelum membuat yang baru.
4. **Kerjakan** di tempat yang sesuai (RULE.md bagian 3), satu file satu tanggung jawab.
5. **Tulis atau perbarui test** di `tests/`.
6. **Perbarui peta** dengan `npm run map`, dan dokumen yang ikut berubah.
7. **Cek** dengan `npm run check`. Kalau mengubah `apps/web`, jalankan juga `npm run build`.
8. **Laporkan** apa yang berubah, perubahan di folder peran lain, dan apa yang belum dicek. Sarankan nama branch dan pesan commit, lalu serahkan commit ke pengguna.

## Perintah

Jalankan dari root repo.

| Perintah | Fungsi |
|---|---|
| `npm install` | Pasang dependency, buat client Prisma, aktifkan cek sebelum commit |
| `npm run dev` | Jalankan web di `http://localhost:3000` |
| `npm run check` | Lint, cek tipe, dan semua test |
| `npm run map` | Perbarui `Docs/MAP.md` |
| `npm test` | Semua test. Satu area: `npm test -- tests/api` |
| `npm run typecheck` | Cek tipe semua paket |
| `npm run lint -w web` | Lint aplikasi web |
| `npm run build` | Build produksi |
| `npm run db:up` | Nyalakan Postgres lokal (Docker harus jalan) |
| `npm run db:migrate` | Migrasi database |
| `npm run agent:chat` | Coba agen di terminal (memakai kuota Gemini) |
