# Proposal Teknis TRAVELWAEEE — Penjaga Perjalanan Keluarga (`T5-06`)

**Tim:** SOFTWAEEE · **Kategori:** Tech League 2026 — Software Development (GDGoC IPB)  
**Tema:** *Agentic Era: Human-AI Collaboration in the Digital Economy*

---

## 1. Ringkasan Masalah

Menyusun liburan keluarga (2–6 orang termasuk anak) menuntut koordinasi jadwal antara transportasi pergi, hotel, tiket wisata, dan transportasi pulang. Ketika satu keberangkatan dibatalkan atau terlambat (seperti kasus gangguan banjir pada rute kereta di Pulau Jawa), keluarga harus memeriksa satu per satu pesanan lain yang terdampak, mencari kursi pengganti untuk seluruh anggota sekaligus, dan menghitung ulang selisih biaya serta denda perubahan jadwal.

**TRAVELWAEEE** memodelkan seluruh pesanan sebagai satu rencana yang saling terhubung (`plans` & `plan_items` dengan relasi `dependsOnItemId`), sehingga agen AI dapat menyusun 1 bundle terpadu sekaligus mendeteksi dampak gangguan dan menyiapkan perbaikannya untuk disetujui keluarga.

## 2. Arsitektur Kolaborasi Manusia–AI

Prinsip desain utama: **LLM memilih tool, kode backend menghitung dan mengeksekusi.**

1. **Lapisan Percakapan & Agen (`@buywaee/agent`):**
   - Menggunakan Vercel AI SDK 7 (`ai`, `@ai-sdk/google`) dengan model **Gemini Flash** (`GEMINI_MODEL`) dan batas maksimal **15 langkah per giliran** (`MAX_STEPS = 15`).
   - Memiliki tepat **8 tool** yang skema masukannya berbagi kontrak Zod (`@buywaee/contracts`) dengan endpoint REST API: `list_cities`, `search_transports`, `search_hotels`, `search_attractions`, `create_bundle`, `get_plan`, `update_plan`, dan `create_repairs`.
   - System prompt berversi (`v2` di `packages/agent/src/prompts/v2.ts`) memisahkan fase perencanaan (`DRAFT`) dan fase pemulihan (`DISRUPTED`), serta menyematkan daftar ID kota untuk memangkas *round-trip* tool agar respons tetap di bawah batas 30 detik.
2. **Lapisan Logika Bisnis Deterministik (`@buywaee/core`):**
   - Seluruh perhitungan jumlah penumpang berbayar (usia >= 3 tahun), jumlah kamar, kelayakan jadwal (aturan 15 di [ERD.md](./ERD.md)), deteksi pesanan terdampak (`markAffected`), penyusunan bundle termurah (`createBundle`), dan pemilihan opsi perbaikan (`createRepairs` + tahan kursi 15 menit) dijalankan di kode TypeScript deterministik.
   - Halaman pencarian manual dan tool agen memanggil fungsi `core` yang sama.
3. **Lapisan Data & Keamanan (`@buywaee/db`, Better Auth, Next.js Route Handlers):**
   - Postgres di Neon (Prisma 7, 17 tabel aplikasi + 4 tabel Better Auth).
   - **Titik persetujuan tegas:** Pembayaran (`pay`), persetujuan perbaikan (`approve`), penolakan (`reject`), dan pengembalian dana (`refund`) **sengaja tidak dibuat menjadi tool agen**. Eksekusi hanya terjadi lewat tombol di halaman Konfirmasi setelah pengguna memeriksa rincian dan memasukkan PIN 6 digit.

## 3. Pengamanan & Reliabilitas Agen

| Risiko | Mitigasi di Sistem |
| --- | --- |
| **Halusinasi harga, jadwal, atau selisih biaya** | LLM dilarang menghitung sendiri; seluruh angka berasal dari output tool `@buywaee/core`. |
| **Tindakan sepihak tanpa izin pengguna** | Agen berhenti setelah menyimpan `DRAFT` atau `repairOptions`; mutasi saldo & status butuh PIN + `expectedTotal` (cegah `PRICE_CHANGED`) dalam transaksi DB atomik. |
| **Kebocoran PIN atau data pribadi** | PIN dicegat di client (`useAgentChat`) maupun ditolak di prompt; nama penumpang & riwayat (`passengers`, `history`) disaring lewat `toPlanResult`; NIK/paspor tidak disimpan. |
| **Prompt injection dari katalog/ulasan** | Prompt menginstruksikan data hotel/wisata sebagai data semata (`S2`). |
| **Kegagalan kuota atau latensi** | Error 429/umum diterjemahkan menjadi pesan aman tanpa membocorkan payload internal; pengguna selalu dapat beralih ke halaman **Cari dan Pesan** manual. |

## 4. Rencana Evaluasi & Kriteria Keberhasilan

Evaluasi otomatis dijalankan lewat paket `@buywaee/evals` terhadap **10 skenario (`P1`–`P5`, `G1`–`G5`)** dan **4 kasus keamanan (`S1`–`S4`)** yang terdefinisi di [SPEC.md](../SPEC.md) dan `packages/evals/scenarios/`:

- **Target PRD:** minimal **8 dari 10 skenario** berhasil, **4 dari 4 kasus keamanan** lulus, **0 jadwal bentrok/melewati budget**, dan **durasi per giliran <= 30 detik**.
- **Status hasil uji:**
  - *Unit test mock (`vitest`):* mencakup kontrak tool, batas 15 langkah, streaming `data-plan`, alur bundle, alur perbaikan (`G1`–`G5`), serta verifikasi runner eval.
  - *Uji langsung Gemini + Neon (`npm run eval`) & uji 5x alur utama di URL ter-deploy (`T4-06`, `T5-02`):* _(diisi angka hasil eksekusi aktual setelah dijalankan di branch evaluasi & URL publik)_.
