# START — Panduan Setup Awal TRAVELWAEEE

Langkah ringkas untuk menyalakan proyek TRAVELWAEEE pertama kali di laptop lokal.

## 1. Prasyarat

Pastikan sudah terpasang:
- **Node.js `>= 22.12`** dan `npm` (cek dengan `node -v`)
- **Git**
- **Akses ke project Neon tim** (minta connection string lewat jalur pribadi)
- **API key Google AI Studio** untuk Gemini (tiap anggota pakai project sendiri)

## 2. Clone & Install Dependency

```bash
git clone https://github.com/Jeremy-Kause/SOFTWAEEE.git
cd SOFTWAEEE
npm install
```

> `npm install` otomatis membuat client database (`postinstall`) dan mengaktifkan cek sebelum commit (`prepare`).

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
| `DATABASE_URL` & `DIRECT_URL` | Dari Neon (Connect > Connection string), branch `dev`. `DATABASE_URL` yang *pooled* (host berisi `-pooler`), `DIRECT_URL` sama tanpa `-pooler` |
| `BETTER_AUTH_URL` | Biarkan `http://localhost:3000` |
| `BETTER_AUTH_SECRET` | Generate string acak dengan perintah di bawah |
| `GEMINI_API_KEY` | API key dari Google AI Studio |
| `GEMINI_MODEL` | Nama model Gemini Flash yang dipakai tim |

Cara generate `BETTER_AUTH_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

> **Jangan pernah commit `.env`** (sudah otomatis diabaikan oleh `.gitignore`).

## 4. Siapkan Database

Branch `dev` yang dibuat dari branch utama sudah berisi tabel dan data, jadi bagian ini bisa dilewati. Untuk database kosong, jalankan dari root repo:

```bash
npm run db:migrate
npm run db:seed
```

- `npm run db:migrate` membuat tabel di database Neon (login dan 17 tabel aplikasi).
- `npm run db:seed` mengisi database kosong dengan katalog dan akun demo, atau menambah katalog yang belum ada di database yang sudah berisi (akun demo di [README.md](./README.md#akun-demo)).
- Lingkungan demo dan pengembangan dijelaskan di [ARCHITECTURE.md](./ARCHITECTURE.md) bagian 9.

## 5. Jalankan Aplikasi

```bash
npm run dev
```

Buka di browser:
- Aplikasi web: `http://localhost:3000`
- Cek health API: `http://localhost:3000/api/health` (harus mengembalikan `{"status":"success","message":"Aplikasi berjalan","data":{"database":"ok"}}`)

## 6. Perintah Verifikasi & Harian

| Perintah | Kegunaan |
|---|---|
| `npm run check` | Test, cek tipe, dan lint sekaligus. Otomatis jalan setiap `git commit` |
| `npm run map` | Perbarui [Docs/MAP.md](./Docs/MAP.md) setelah menambah atau menghapus file dan fungsi |
| `npm test` | Jalankan tes Vitest (tidak memakai kuota Gemini) |
| `npm run typecheck` | Cek tipe TypeScript di semua paket |
| `npm run lint -w web` | Cek lint aplikasi web |
| `npm run build` | Uji build produksi `apps/web` |
| `npm run agent:chat` | Uji chat agen Gemini di terminal (memakai kuota API) |

## 7. Skill untuk asisten AI

Repo ini memakai [Superpowers](https://github.com/obra/superpowers) (alur kerja: rencana, TDD, debugging) dan [Ponytail](https://github.com/DietrichGebert/ponytail) (kode sesederhana mungkin). Pengaturan bersama disimpan di `.agents/settings.json`. Claude Code tidak membaca folder itu secara otomatis, jadi tiap anggota memasang keduanya sekali.

**Claude Code**, dari root repo:

```powershell
claude plugin marketplace add DietrichGebert/ponytail
```

```powershell
claude plugin install ponytail@ponytail --scope project
```

```powershell
claude plugin install superpowers@claude-plugins-official --scope project
```

Setelah itu mulai sesi baru.

**Antigravity:**

```powershell
agy plugin install https://github.com/obra/superpowers
```

```powershell
agy plugin install https://github.com/DietrichGebert/ponytail
```

## Sebelum Mulai Coding

1. Baca [AGENTS.md](./AGENTS.md) untuk batas folder tiap peran (`Frontend`, `Backend 1`, `Backend 2`, `LLM`) dan [RULE.md](./RULE.md) untuk aturan kode dan Git.
2. Lihat [Docs/PRD.md](./Docs/PRD.md) (fitur & cakupan), [SPEC.md](./SPEC.md) (skenario demo & kriteria selesai), dan [ARCHITECTURE.md](./ARCHITECTURE.md) (struktur kode & alur sistem).
3. Cek [Docs/MAP.md](./Docs/MAP.md) supaya tidak membuat ulang yang sudah ada, dan [tests/README.md](./tests/README.md) untuk format test.
4. Kerjakan fitur di branch baru per fitur (misalnya `fe/halaman-cari-hotel`, `be1/api-rencana`, `llm/tools-pencarian`), lalu ajukan pull request ke `main`.
