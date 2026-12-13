# START — Panduan Setup Awal BUYWAEE

Langkah ringkas untuk menyalakan proyek BUYWAEE pertama kali di laptop lokal.

## 1. Prasyarat

Pastikan sudah terpasang:
- **Node.js `>= 22.12`** dan `npm` (cek dengan `node -v`)
- **Git**
- **Docker Desktop** (untuk menjalankan Postgres lokal)
- **API key Google AI Studio** untuk Gemini (tiap anggota pakai project sendiri)

## 2. Clone & Install Dependency

```bash
git clone https://github.com/Jeremy-Kause/SOFTWAEEE.git
cd SOFTWAEEE
npm install
```

> `npm install` otomatis menjalankan `prisma generate` (`postinstall`), jadi client database langsung siap.

## 3. Siapkan File `.env`

Salin `.env.example` menjadi `.env`:

- **Windows (PowerShell):**
  ```powershell
  Copy-Item .env.example .env
  ```
- **Git Bash / macOS / Linux:**
  ```bash
  cp .env.example .env
  ```

Buka `.env` lalu isi variabel yang wajib:

| Variabel | Cara isi |
|---|---|
| `DATABASE_URL` & `DIRECT_URL` | Biarkan default (sudah mengarah ke Postgres Docker di port `5433`) |
| `BETTER_AUTH_URL` | Biarkan `http://localhost:3000` |
| `BETTER_AUTH_SECRET` | Generate string acak dengan perintah di bawah |
| `GEMINI_API_KEY` | API key dari Google AI Studio |
| `GEMINI_MODEL` | Nama model Gemini Flash yang dipakai tim |

Cara generate `BETTER_AUTH_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

> **Jangan pernah commit `.env`** (sudah otomatis diabaikan oleh `.gitignore`).

## 4. Nyalakan Database & Migrasi

Pastikan **Docker Desktop sudah berjalan**, lalu jalankan dari root repo:

```bash
npm run db:up
npm run db:migrate
```

- `npm run db:up` menyalakan Postgres 17 lokal di `localhost:5433`.
- `npm run db:migrate` membuat tabel di database lokal.

## 5. Jalankan Aplikasi

```bash
npm run dev
```

Buka di browser:
- Aplikasi web: `http://localhost:3000`
- Cek health API: `http://localhost:3000/api/health` (harus mengembalikan `{"status":"ok"}`)

## 6. Perintah Verifikasi & Harian

| Perintah | Kegunaan |
|---|---|
| `npm run typecheck` | Cek tipe TypeScript di semua paket |
| `npm test` | Jalankan tes Vitest (tidak memakai kuota Gemini) |
| `npm run lint -w web` | Cek lint aplikasi web |
| `npm run build` | Uji build produksi `apps/web` |
| `npm run agent:chat` | Uji chat agen Gemini di terminal (memakai kuota API) |

## Sebelum Mulai Coding

1. Baca [AGENTS.md](./AGENTS.md) untuk aturan batas folder tiap peran (`Frontend`, `Backend 1`, `Backend 2`, `LLM`) dan aturan Git.
2. Lihat [SPEC.md](./SPEC.md) (fitur & prioritas) dan [ARCHITECTURE.md](./ARCHITECTURE.md) (struktur kode & alur sistem).
3. Kerjakan fitur di branch baru per fitur (misalnya `fe/halaman-katalog`, `be1/api-katalog`, `llm/tools-pencarian`), lalu ajukan pull request ke `main`.
