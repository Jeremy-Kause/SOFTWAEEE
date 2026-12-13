# Product Backlog — BUYWAEE (Tim SOFTWAEEE)

Disusun dari dokumen proyek:
- [SPEC.md](../SPEC.md)
- [ARCHITECTURE.md](../ARCHITECTURE.md)
- [PRD.md](./PRD.md)
- [API.md](./API.md)
- [SCHEMA.md](./SCHEMA.md)

**Repositori:** [Jeremy-Kause/SOFTWAEEE](https://github.com/Jeremy-Kause/SOFTWAEEE)  
**GitHub Project Board:** [BUYWAEE — Product Backlog (#3)](https://github.com/users/Jeremy-Kause/projects/3)  
**Issues & Milestones:** [Issues](https://github.com/Jeremy-Kause/SOFTWAEEE/issues) · [Milestones](https://github.com/Jeremy-Kause/SOFTWAEEE/milestones)  
**Rentang waktu efektif:** 13 Desember 2026 – 6 Januari 2027 pukul 23.59 WIB (4 minggu / 4 tonggak)  
**Tenggat keras:** 4 Januari 2027, semua P0 dan P1 selesai, ter-deploy, dan bisa diakses publik.

---

## Ringkasan Struktur GitHub Backlog

### Milestones (4 Tonggak)
| Milestone | Rentang | Tenggat | Fokus Utama |
| --- | --- | --- | --- |
| **Minggu 1: Fondasi, Skema, Data Awal & Katalog** | 13–19 Des 2026 | 19 Des 2026 | Monorepo, database lokal, kontrak katalog, skema database, data sintetis awal, desain & katalog FE, setup Gemini + loop FakeLLM |
| **Minggu 2: API Inti, Optimasi, Halaman Asisten & Loop Agen** | 20–26 Des 2026 | 26 Des 2026 | API katalog/agen/keranjang, rumus skor & `optimize_checkout`, jebakan demo, halaman Asisten, streaming, tools 1–3, skenario eval |
| **Minggu 3: Persetujuan, PIN, Evaluasi & Deploy** | 27 Des 2026 – 2 Jan 2027 | 2 Jan 2027 | Persetujuan + endpoint PIN, pesanan/dompet, deploy Vercel + DB demo, kartu persetujuan/PIN, P1, `npm run eval` v1–v3, opsi P2 |
| **Minggu 4: Dokumen Lomba, Video Demo & Code Freeze** | 3–6 Jan 2027 | 6 Jan 2027 | Naskah & rekaman video 1x rekam, evaluasi akhir + 7 uji manual, poster, proposal PDF IEEE, README 9 bagian, pengumpulan |

### Konvensi Label
- **Peran:** `role:FE`, `role:BE1`, `role:BE2`, `role:LLM`, `role:all`
- **Prioritas:** `priority:P0` (wajib video demo), `priority:P1` (wajib versi lomba), `priority:P2` (opsional jika P0 & P1 selesai)
- **Tipe:** `type:setup`, `type:feature`, `type:handoff`, `type:testing-eval`, `type:deliverable`

### Kolom GitHub Project (`BUYWAEE — Product Backlog`)
- **Status:** `Backlog`, `Todo`, `In Progress`, `In Review`, `Done`
- **Custom Fields:** `Role`, `Priority`, `Week`, `Target Date`, `Handoff`

---

## Peta 10 Titik Koordinasi (Handoff)

| # | Target | Dari | Ke | Serah Terima | Item Backlog |
| --- | --- | --- | --- | --- | --- |
| H1 | 14 Des | BE1 | Semua | Monorepo jalan (`npm run dev`), `.env.example`, database lokal (`npm run db:up`) | [`M1-01` (#1)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/1) |
| H2 | 15 Des | BE1 + FE | Semua | Kontrak API katalog di `packages/contracts` (Zod + contoh JSON) | [`M1-02` (#2)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/2) |
| H3 | 16 Des | BE1 | BE2, LLM | Skema database final (20 tabel aplikasi + 4 tabel login) & sudah di-migrasi | [`M1-03` (#3)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/3) |
| H4 | 17 Des | BE2 | FE, LLM | Data sintetis versi awal di `packages/db/data/generated/` | [`M1-06` (#6)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/6) |
| H5 | 19 Des | BE2 | LLM | Daftar fungsi `core` beserta masukan & hasil (dasar *tools*) | [`M1-07` (#7)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/7) |
| H6 | 22 Des | LLM | FE | Format kejadian *streaming* agen + contoh rekaman | [`M2-02` (#15)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/15) |
| H7 | 24 Des | BE1 | FE, LLM | Kontrak persetujuan & pembayaran (kartu persetujuan, endpoint PIN) | [`M2-05` (#18)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/18) |
| H8 | 26 Des | BE2 | LLM | Kunci jawaban skenario evaluasi (daftar barang & total diharapkan) | [`M2-10` (#23)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/23) |
| H9 | 2 Jan | BE1 | Semua | URL *deploy* + akun demo yang stabil | [`M3-05` (#32)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/32) |
| H10 | 4 Jan | LLM | FE | Naskah video final | [`M4-01` (#43)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/43) |

---

## Minggu 1: Fondasi, Skema, Data Awal & Katalog (13–19 Des 2026)

| ID | Judul | Peran | Prioritas | Tipe | Target |
| --- | --- | --- | --- | --- | --- |
| [`M1-01` (#1)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/1) | `[BE1] Setup monorepo, .env.example, dan database lokal` | BE1 | P0 | setup, handoff | 2026-12-14 |
| [`M1-02` (#2)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/2) | `[BE1+FE] Sepakati kontrak API katalog di packages/contracts` | BE1, FE | P0 | handoff | 2026-12-15 |
| [`M1-03` (#3)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/3) | `[BE1] Skema database Prisma (20 tabel) dan migrasi final` | BE1 | P0 | setup, handoff | 2026-12-16 |
| [`M1-04` (#4)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/4) | `[BE1] Implementasi seed.ts (akun demo), GET /api/health, dan login Better Auth` | BE1 | P0 | feature | 2026-12-19 |
| [`M1-05` (#5)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/5) | `[BE2] Kumpulkan acuan harga dan atribut katalog secara manual` | BE2 | P0 | setup | 2026-12-16 |
| [`M1-06` (#6)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/6) | `[BE2] Buat berkas data/base/ dan generator data sintetis versi awal` | BE2 | P0 | feature, handoff | 2026-12-17 |
| [`M1-07` (#7)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/7) | `[BE2] Fungsi katalog di core dan serahkan daftar fungsi core ke LLM` | BE2 | P0 | feature, handoff | 2026-12-19 |
| [`M1-08` (#8)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/8) | `[FE] Desain alur skenario kedai kopi, wireframe 6 layar P0, dan sistem desain Tailwind` | FE | P0 | setup | 2026-12-16 |
| [`M1-09` (#9)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/9) | `[FE] Bangun layout utama, navigasi, halaman login, pencarian (/cari), dan detail produk (/produk/[id])` | FE | P0 | feature | 2026-12-19 |
| [`M1-10` (#10)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/10) | ~~`[FE+All] Siapkan formulir survei UMKM, wawancara responden, dan rekap hasil`~~ **Dibatalkan:** tim tidak melakukan survei | FE, All | P1 | deliverable | – |
| [`M1-11` (#11)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/11) | `[LLM] Setup Gemini API key, model, klien Vercel AI SDK, dan 1 tool contoh` | LLM | P0 | setup | 2026-12-16 |
| [`M1-12` (#12)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/12) | `[LLM] Bangun tool registry, loop agen (FakeLLM), guard, dan tes lapis 1–3` | LLM | P0 | feature, testing-eval | 2026-12-19 |
| [`M1-13` (#13)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/13) | `[LLM] Tulis draf system prompt v1 dan deskripsi 3 tool pencarian` | LLM | P0 | feature | 2026-12-19 |

M1-01 sudah disiapkan: monorepo, `.env.example`, Postgres lokal, dan dasar login Better Auth. Project Supabase dipindah ke M3-05.

---

## Minggu 2: API Inti, Optimasi, Halaman Asisten & Loop Agen (20–26 Des 2026)

| ID | Judul | Peran | Prioritas | Tipe | Target |
| --- | --- | --- | --- | --- | --- |
| [`M2-01` (#14)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/14) | `[BE1] Implementasi endpoint API katalog` | BE1 | P0 | feature | 2026-12-20 |
| [`M2-02` (#15)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/15) | `[LLM] Implementasi kejadian streaming agen, simpan agent_messages, dan serahkan contoh rekaman ke FE` | LLM | P0 | feature, handoff | 2026-12-22 |
| [`M2-03` (#16)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/16) | `[BE1+LLM] Implementasi route sesi agen & streaming (/api/agent/sessions)` | BE1, LLM | P0 | feature, handoff | 2026-12-23 |
| [`M2-04` (#17)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/17) | `[BE1] Implementasi endpoint keranjang & POST /api/cart/optimize` | BE1 | P0 | feature | 2026-12-24 |
| [`M2-05` (#18)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/18) | `[BE1] Sepakati kontrak persetujuan dan pembayaran (kartu persetujuan & endpoint PIN)` | BE1 | P0 | handoff | 2026-12-24 |
| [`M2-06` (#19)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/19) | `[BE2] Implementasi rumus skor (Bayesian, SAW, penalti), voucher, dan ongkir + tes Vitest` | BE2 | P0 | feature, testing-eval | 2026-12-22 |
| [`M2-07` (#20)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/20) | `[BE2] Implementasi optimize_checkout dan tes tabel PRD (519 / 495 / 493 ribu)` | BE2 | P0 | feature, testing-eval | 2026-12-24 |
| [`M2-08` (#21)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/21) | `[BE2] Lengkapi 9 jebakan demo dan data sintetis versi lengkap (±35.000 baris)` | BE2 | P0 | feature | 2026-12-24 |
| [`M2-09` (#22)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/22) | `[BE2+BE1] Implementasi handler tools LLM urutan 1 dan 2 (+ tes Vitest)` | BE2, BE1 | P0 | feature | 2026-12-24 |
| [`M2-10` (#23)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/23) | `[BE2] Siapkan kunci jawaban 12 skenario evaluasi untuk LLM` | BE2 | P1 | handoff, testing-eval | 2026-12-26 |
| [`M2-11` (#24)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/24) | `[FE] Mockup detail Asisten & kartu persetujuan + bangun Chat, Jejak Kerja streaming, dan Panel Daftar Belanja` | FE | P0 | feature | 2026-12-26 |
| [`M2-12` (#25)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/25) | `[FE] Sambungkan halaman katalog (/cari, /produk/[id]) ke API sungguhan` | FE | P0 | feature | 2026-12-26 |
| [`M2-13` (#26)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/26) | `[LLM] Tulis deskripsi tools urutan 2–3, mekanisme pause/resume persetujuan, dan capai target isi keranjang kedai kopi` | LLM | P0 | feature | 2026-12-26 |
| [`M2-14` (#27)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/27) | `[LLM] Tulis 12 skenario evaluasi di packages/evals/scenarios/` | LLM | P1 | testing-eval | 2026-12-26 |

---

## Minggu 3: Persetujuan, PIN, Evaluasi & Deploy (27 Des 2026 – 2 Jan 2027)

| ID | Judul | Peran | Prioritas | Tipe | Target |
| --- | --- | --- | --- | --- | --- |
| [`M3-01` (#28)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/28) | `[BE1] Implementasi endpoint persetujuan (daftar & pembayaran) dan endpoint PIN (/api/payments/confirm)` | BE1 | P0 | feature | 2026-12-29 |
| [`M3-02` (#29)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/29) | `[BE1] Implementasi endpoint pesanan, dompet, profil, dan alamat` | BE1 | P0 | feature | 2026-12-30 |
| [`M3-03` (#30)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/30) | `[BE1+BE2] Implementasi endpoint ongkir, voucher, checkout manual, price-history, uploads, dan endpoint demo` | BE1, BE2 | P1 | feature | 2027-01-02 |
| [`M3-04` (#31)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/31) | `[BE1+BE2] Implementasi handler tools LLM urutan 3 dan 4 (+ tes Vitest)` | BE1, BE2 | P0 | feature | 2027-01-02 |
| [`M3-05` (#32)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/32) | `[BE1] Deploy aplikasi ke Vercel + database Supabase dan pastikan akun demo stabil` | BE1 | P0 | setup, handoff | 2027-01-02 |
| [`M3-06` (#33)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/33) | `[FE] Implementasi Kartu Persetujuan Daftar dan Kartu Pembayaran + PIN (modal)` | FE | P0 | feature | 2026-12-30 |
| [`M3-07` (#34)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/34) | `[FE] Implementasi halaman Pesanan (/akun/pesanan), Dompet (/akun/dompet), dan sambungkan Asisten ke agen sungguhan` | FE | P0 | feature | 2027-01-01 |
| [`M3-08` (#35)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/35) | `[FE] Implementasi fitur P1: Keranjang + F8 Checkout Hemat, Checkout Manual, Beranda/Kategori, dan Unggah Berkas` | FE | P1 | feature | 2027-01-02 |
| [`M3-09` (#36)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/36) | `[FE] Lengkapi state loading/empty/error di semua layar + uji responsif (HP/laptop) & usability (2–3 orang)` | FE | P0 | testing-eval | 2027-01-02 |
| [`M3-10` (#37)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/37) | `[LLM] Bangun runner evaluasi (npm run eval) dan jalankan putaran evaluasi v1, v2, v3` | LLM, BE2 | P1 | testing-eval | 2027-01-01 |
| [`M3-11` (#38)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/38) | `[LLM] Integrasi tool urutan 4 (parse_shopping_list dll.) & verifikasi E2E skenario utama di server deploy` | LLM | P0 | feature, testing-eval | 2027-01-02 |
| [`M3-12` (#39)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/39) | `[P2][FE+BE1] Pelacakan pesanan dan detail riwayat status pengiriman simulasi` | FE, BE1 | P2 | feature | 2027-01-02 |
| [`M3-13` (#40)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/40) | `[P2][FE+BE2] Tanda diskon palsu di tampilan & grafik riwayat harga 30 hari` | FE, BE2 | P2 | feature | 2027-01-02 |
| [`M3-14` (#41)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/41) | `[P2][FE+BE1+LLM] Dompet voucher kreator & halaman Voucher Saya` | FE, BE1, LLM | P2 | feature | 2027-01-02 |
| [`M3-15` (#42)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/42) | `[P2][FE+BE2+LLM] Ringkasan ulasan produk oleh agen & halaman Toko (/toko/[id])` | FE, BE2, LLM | P2 | feature | 2027-01-02 |

- M3-01 mencakup empat syarat pembayaran di [ARCHITECTURE.md](../ARCHITECTURE.md) bagian 7.
- M3-14 butuh tabel baru, karena [SCHEMA.md](./SCHEMA.md) tidak memuat voucher kreator.

---

## Minggu 4: Dokumen Lomba, Video Demo & Code Freeze (3–6 Jan 2027)

| ID | Judul | Peran | Prioritas | Tipe | Target |
| --- | --- | --- | --- | --- | --- |
| [`M4-01` (#43)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/43) | `[LLM] Susun naskah video demo final (90 detik–3 menit, 1x rekam)` | LLM | P0 | deliverable, handoff | 2027-01-04 |
| [`M4-02` (#44)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/44) | `[LLM+BE1+BE2] Uji manual 7 kasus wajib, evaluasi akhir di server deploy, dan reset data demo` | LLM, BE1, BE2 | P0 | testing-eval | 2027-01-05 |
| [`M4-03` (#45)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/45) | `[FE] Latihan 3x, rekam video demo final dari aplikasi ter-deploy, dan polesan tampilan terakhir` | FE | P0 | deliverable | 2027-01-05 |
| [`M4-04` (#46)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/46) | `[FE+All] Desain dan finalisasi poster digital lomba` | FE, LLM, BE2 | P1 | deliverable | 2027-01-05 |
| [`M4-05` (#47)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/47) | `[LLM+All] Tulis dan finalisasi Proposal Teknis (PDF, sitasi IEEE)` | LLM, BE1, BE2, FE | P0 | deliverable | 2027-01-05 |
| [`M4-06` (#48)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/48) | `[BE1+All] Tulis README 9 bagian di repositori publik & uji getting started` | BE1, All | P0 | deliverable | 2027-01-05 |
| [`M4-07` (#49)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/49) | `[All] Cek silang akhir, code freeze, dan pengumpulan formulir lomba` | All | P0 | deliverable | 2027-01-06 |

---

## Definisi Selesai (Definition of Done)

### Umum (Semua Tugas)
- [ ] Kode masuk `main` lewat *pull request* yang direview minimal 1 anggota lain
- [ ] `npm run typecheck` dan `npm test` lulus
- [ ] Kalau mengubah `apps/web`: `npm run lint -w web` dan `npm run build` lulus
- [ ] Berjalan di lokal; setelah deploy (paling lambat 4 Januari) diuji ulang di aplikasi ter-*deploy*
- [ ] Sudah dicoba oleh 1 anggota lain
- [ ] Perubahan bentuk data / perilaku agen ikut memperbarui dokumen (SPEC, ARCHITECTURE, PRD) & skenario evaluasi
- [ ] Tidak ada rahasia di repositori; 100% data sintetis

### Tambahan per Peran
- **Backend & Data:** Semua fungsi `core` penghitung uang memiliki tes Vitest (termasuk edge case), endpoint sesuai `packages/contracts`, `npm run db:seed` deterministik, endpoint PIN idempoten & tidak bisa dipanggil tool LLM.
- **Frontend:** Data dari API sungguhan, state loading/empty/error lengkap, rapi di HP (~380px) & laptop, aksesibel lewat keyboard & berlabel, format rupiah/WIB konsisten, skenario kedai kopi jalan tanpa bantuan developer.
- **LLM:** Tes lapis 1–3 lulus di setiap commit, evaluasi akhir memenuhi target dengan pelanggaran keamanan `0` dan kejujuran angka `100%`, nama model & versi prompt tercatat di README, 7 kasus manual lolos di server deploy.
