# Product Backlog — TRAVELWAEEE (Tim SOFTWAEEE)

> Backlog ini belum disesuaikan dengan [PRD 22 Desember](./PRD.md). ID fitur (B1–B14, A1–A9) dan alur 3 bundle berasal dari PRD 17 Desember; bedanya ada di [SPEC.md](../SPEC.md) bagian 8.

Disusun dari dokumen proyek:
- [PRD 17 Desember](./archive/PRD-2026-12-17.md)
- [SPEC 17 Desember](./archive/SPEC-2026-12-17.md)
- [ARCHITECTURE.md](../ARCHITECTURE.md)
- [API.md](./API.md)
- [SCHEMA.md](./SCHEMA.md)
- [DATA.md](./DATA.md)

**Repositori:** [Jeremy-Kause/SOFTWAEEE](https://github.com/Jeremy-Kause/SOFTWAEEE)  
**GitHub Project Board:** [TRAVELWAEEE — Product Backlog (#4)](https://github.com/users/Jeremy-Kause/projects/4)  
**Issues & Milestones:** [Issues](https://github.com/Jeremy-Kause/SOFTWAEEE/issues) · [Milestones](https://github.com/Jeremy-Kause/SOFTWAEEE/milestones)  
**Rentang waktu efektif:** 17 Desember 2026 – 6 Januari 2027 pukul 23.59 WIB (7 tonggak)  
**Tenggat keras:** 2 Januari 2027, semua P0 berjalan dari permintaan sampai e-tiket di aplikasi ter-deploy. Submit 5 Januari; batas resmi 6 Januari 2027 pukul 23.59 WIB.

> Issue GitHub sudah dibuat untuk tugas di bawah. Issue lama #1–#49 (`M1-01` sampai `M4-07`) milik backlog BUYWAEE sudah ditutup.

---

## Ringkasan

45 tugas: 39 P0 (wajib sebelum 2 Januari), 6 P1 (fitur tambahan, dikerjakan setelah P0 lulus; dipotong lebih dulu kalau waktu mepet). P2 tidak dijadwalkan: B12 bayar DP, B13 refund dan reschedule, B14 sewa mobil dan antar-jemput.

**Sudah ada sebelum backlog ini:** monorepo, `.env.example`, Postgres lokal, login Better Auth, `/api/health`, klien Gemini dengan satu tool contoh, skema Prisma (28 tabel aplikasi dan 4 tabel login) beserta migrasi `20261217120000_travel_schema` yang belum dijalankan di database nyata (T1-02), dan kontrak API beserta skema Zod masukan 19 tool.

### Tim dan penanggung jawab

Setiap tugas punya satu penanggung jawab (tugas yang melibatkan semua orang ditandai Semua). Penanggung jawab menjadi *assignee* issue; yang membantu disebut di kolom Dibantu dan di isi issue.

| Peran | Nama | Akun GitHub | Penanggung jawab | P0 | P1 | Membantu |
| --- | --- | --- | --- | --- | --- | --- |
| Frontend | Arya Putra Pratama | `chenn19I` | 13 | 11 | 2 | 2 |
| Backend 1 | Delvin Laurens | `DelvinLaurens` | 13 | 12 | 1 | 4 |
| Backend 2 | Felix Benedicctus Setiawan | `CrowZF01` | 12 | 10 | 2 | 7 |
| LLM | Jeremy Zadrimman Kause | `Jeremy-Kause` | 13 | 12 | 1 | 2 |

### Milestone (7 tonggak, dari PRD)

| Milestone | Tenggat | Fokus |
| --- | --- | --- |
| **T1 (18 Des): Fondasi dan deploy pertama** | 18 Des 2026 | Repositori, setup, skema database di Neon dan lokal, deploy pertama (/api/health), wireframe layar P0. |
| **T2 (22 Des): Data sintetis dan pencarian** | 22 Des 2026 | Data sintetis terisi, pencarian transportasi dan hotel berjalan di API dan halaman, loop agen dengan FakeLLM. |
| **T3 (26 Des): Agen menghasilkan 3 bundle** | 26 Des 2026 | Aturan kelayakan, penyusun 3 bundle, rencana perjalanan, stream agen, halaman Asisten, 12 skenario evaluasi. |
| **T4 (30 Des): Persetujuan, penahanan, pembayaran PIN** | 30 Des 2026 | Persetujuan bundle, penahanan 15 menit, pembayaran PIN, pesanan dan e-tiket, kartu persetujuan dan pembayaran. |
| **T5 (2 Jan): Flow utama sampai e-tiket di server deploy** | 2 Jan 2027 | Semua P0 berjalan di server deploy, runner evaluasi, uji responsif, waktu 3 bundle di bawah 30 detik. |
| **T6 (4 Jan): Evaluasi akhir dan video** | 4 Jan 2027 | Fitur P1 bila P0 lulus, naskah dan rekaman video, uji manual 8 kasus, evaluasi akhir di server deploy. |
| **T7 (5-6 Jan): Pengumpulan** | 6 Jan 2027 | Poster, proposal, README, cek silang, code freeze, submit 5 Januari. Batas resmi 6 Januari 23.59 WIB. |

### Konvensi Label
- **Peran:** `role:FE`, `role:BE1`, `role:BE2`, `role:LLM`, `role:all`
- **Prioritas:** `priority:P0` (wajib sebelum 2 Januari), `priority:P1` (fitur tambahan setelah P0 lulus)
- **Tipe:** `type:setup`, `type:feature`, `type:handoff`, `type:testing-eval`, `type:deliverable`

### Kolom GitHub Project
- **Status:** `Backlog`, `Todo`, `In Progress`, `In Review`, `Done`
- **Custom Fields:** `Role`, `Priority`, `Week` (Minggu 1–4 menurut tanggal target), `Target Date`, `Handoff`

---

## Peta Titik Koordinasi (Handoff)

| # | Target | Dari | Ke | Serah Terima | Item Backlog |
| --- | --- | --- | --- | --- | --- |
| H1 | 18 Des | BE1 | Semua | URL deploy pertama dan akses Neon | [`T1-01` (#51)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/51) |
| H2 | 18 Des | BE1 | BE2, LLM, FE | Skema final dan migrasi (Docs/SCHEMA.md) | [`T1-02` (#52)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/52) |
| H3 | 21 Des | BE2 | FE, LLM, BE1 | Data sintetis P0 di packages/db/data/generated/ | [`T2-02` (#55)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/55) |
| H4 | 22 Des | BE2 | LLM | Daftar fungsi core beserta masukan dan hasil (dasar tool) | [`T2-05` (#58)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/58) |
| H5 | 23 Des | LLM | FE | Format stream agen dan contoh rekaman | [`T3-05` (#67)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/67) |
| H6 | 26 Des | BE2 | LLM | Kunci jawaban 12 skenario evaluasi | [`T3-07` (#69)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/69) |
| H7 | 28 Des | BE1 | FE, LLM | Kontrak persetujuan dan pembayaran dengan contoh JSON | [`T4-01` (#72)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/72) |
| H8 | 1 Jan | BE1 | Semua | URL deploy dan akun demo yang stabil | [`T5-01` (#79)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/79) |
| H9 | 3 Jan | LLM | FE | Naskah video final | [`T6-06` (#89)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/89) |

---

## T1 (18 Des): Fondasi dan deploy pertama

Repositori, setup, skema database di Neon dan lokal, deploy pertama (/api/health), wireframe layar P0.

| ID | Judul | Penanggung jawab | Dibantu | Prioritas | Tipe | Target | Fitur PRD |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [`T1-01` (#51)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/51) | Deploy pertama ke Vercel dan Neon, /api/health berjalan di URL publik | Delvin (BE1) | - | P0 | setup, handoff | 2026-12-18 | - |
| [`T1-02` (#52)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/52) | Terapkan migrasi travel_schema di Neon dan Postgres lokal, lalu review skema bersama | Delvin (BE1) | - | P0 | setup, handoff | 2026-12-18 | - |
| [`T1-03` (#53)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/53) | Wireframe layar P0 dan sistem desain Tailwind dan shadcn/ui | Arya (Frontend) | - | P0 | setup | 2026-12-18 | B1, B2, B3, B6, B8, B9, B10, A1, A2 |

---

## T2 (22 Des): Data sintetis dan pencarian

Data sintetis terisi, pencarian transportasi dan hotel berjalan di API dan halaman, loop agen dengan FakeLLM.

| ID | Judul | Penanggung jawab | Dibantu | Prioritas | Tipe | Target | Fitur PRD |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [`T2-01` (#54)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/54) | Kumpulkan acuan harga dan data lokasi secara manual | Felix (BE2) | - | P0 | setup | 2026-12-20 | B2, B3 |
| [`T2-02` (#55)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/55) | Generator data sintetis P0 dengan seed tetap dan tes validasi data | Felix (BE2) | - | P0 | feature, handoff | 2026-12-21 | B2, B3, B4 |
| [`T2-03` (#56)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/56) | Seed akun demo dan traveler tersimpan, serta login Better Auth | Delvin (BE1) | - | P0 | feature | 2026-12-21 | B1, B7 |
| [`T2-04` (#57)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/57) | Endpoint lokasi, area, pencarian dan detail transportasi, pencarian dan detail hotel | Delvin (BE1) | - | P0 | feature | 2026-12-22 | B2, B3, B4 |
| [`T2-05` (#58)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/58) | core: lokasi, pencarian transportasi (langsung dan 1 transit), dan harga penumpang + tes Vitest | Felix (BE2) | - | P0 | feature, testing-eval, handoff | 2026-12-22 | B2, B4 |
| [`T2-06` (#59)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/59) | core: pencarian hotel, jumlah kamar, dan rating terkoreksi + tes Vitest | Felix (BE2) | - | P0 | feature, testing-eval | 2026-12-22 | B3, B4 |
| [`T2-07` (#60)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/60) | Layout utama, navigasi, halaman login, dan akun (saldo di header) | Arya (Frontend) | - | P0 | feature | 2026-12-21 | B1 |
| [`T2-08` (#61)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/61) | Halaman cari dan detail transportasi serta cari dan detail hotel | Arya (Frontend) | - | P0 | feature | 2026-12-22 | B2, B3, B4 |
| [`T2-09` (#62)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/62) | Registry tool, loop agen dengan FakeLLM, guard, dan tes lapis 1–3 | Jeremy (LLM) | - | P0 | feature, testing-eval | 2026-12-22 | A6, A9 |

---

## T3 (26 Des): Agen menghasilkan 3 bundle

Aturan kelayakan, penyusun 3 bundle, rencana perjalanan, stream agen, halaman Asisten, 12 skenario evaluasi.

| ID | Judul | Penanggung jawab | Dibantu | Prioritas | Tipe | Target | Fitur PRD |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [`T3-01` (#63)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/63) | core: aturan kelayakan jadwal dan catatan jadwal + tes otomatis | Felix (BE2) | - | P0 | feature, testing-eval | 2026-12-24 | A2 |
| [`T3-02` (#64)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/64) | core: skor dan penyusun 3 bundle (Hemat, Seimbang, Nyaman) | Felix (BE2) | - | P0 | feature, testing-eval | 2026-12-24 | A2 |
| [`T3-03` (#65)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/65) | core: variasi perjalanan, budget tidak cukup, dan ganti satu komponen | Felix (BE2) | - | P0 | feature, testing-eval | 2026-12-26 | A3, A4, A5 |
| [`T3-04` (#66)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/66) | core dan endpoint ringkasan perjalanan, rencana perjalanan, dan penumpang | Delvin (BE1) | - | P0 | feature | 2026-12-25 | B6, B7, A1, A2, A3 |
| [`T3-05` (#67)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/67) | Sesi agen dan stream pesan serta penyimpanan agent_messages | Jeremy (LLM) | Delvin (BE1) | P0 | feature, handoff | 2026-12-23 | A9 |
| [`T3-06` (#68)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/68) | Tool baca dan tulis draf, system prompt v1, asisten perencana, dan 3 bundle dari percakapan | Jeremy (LLM) | - | P0 | feature | 2026-12-26 | A1, A2, A9 |
| [`T3-07` (#69)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/69) | Tulis 12 skenario evaluasi dan kunci jawabannya | Jeremy (LLM) | Felix (BE2) | P0 | testing-eval, handoff | 2026-12-26 | A1–A7 |
| [`T3-08` (#70)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/70) | Halaman Asisten: chat, jejak kerja, panel ringkasan perjalanan, dan 3 kartu bundle | Arya (Frontend) | - | P0 | feature | 2026-12-26 | A1, A2, A9 |
| [`T3-09` (#71)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/71) | Rencana perjalanan manual: tambah item, penumpang, total, dan catatan jadwal | Arya (Frontend) | - | P0 | feature | 2026-12-26 | B6, B7 |

---

## T4 (30 Des): Persetujuan, penahanan, pembayaran PIN

Persetujuan bundle, penahanan 15 menit, pembayaran PIN, pesanan dan e-tiket, kartu persetujuan dan pembayaran.

| ID | Judul | Penanggung jawab | Dibantu | Prioritas | Tipe | Target | Fitur PRD |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [`T4-01` (#72)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/72) | Endpoint persetujuan bundle (token sekali pakai, 5 menit, terikat isi) | Delvin (BE1) | - | P0 | feature, handoff | 2026-12-28 | A6 |
| [`T4-02` (#73)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/73) | Penahanan: cek ulang, kurangi stok bersyarat, tahan 15 menit, dan pelepasan tahanan | Delvin (BE1) | - | P0 | feature, testing-eval | 2026-12-29 | B8 |
| [`T4-03` (#74)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/74) | Pembayaran dengan PIN, dompet, pesanan, dan e-tiket | Delvin (BE1) | - | P0 | feature, testing-eval | 2026-12-30 | B9, B10 |
| [`T4-04` (#75)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/75) | Pengganti saat kursi atau kamar habis dan endpoint skenario demo | Felix (BE2) | Delvin (BE1) | P0 | feature | 2026-12-29 | A7 |
| [`T4-05` (#76)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/76) | Tool persetujuan dan aksi, pause dan resume, serta penolakan PIN di chat | Jeremy (LLM) | - | P0 | feature, testing-eval | 2026-12-30 | A3, A6, A7 |
| [`T4-06` (#77)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/77) | Kartu persetujuan bundle, penahanan 15 menit, dan kartu pembayaran dengan PIN | Arya (Frontend) | - | P0 | feature | 2026-12-30 | A6, B8, B9 |
| [`T4-07` (#78)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/78) | Pesanan dan e-tiket, halaman akun, dan sambungan Asisten ke agen sungguhan | Arya (Frontend) | - | P0 | feature | 2026-12-30 | B1, B10 |

---

## T5 (2 Jan): Flow utama sampai e-tiket di server deploy

Semua P0 berjalan di server deploy, runner evaluasi, uji responsif, waktu 3 bundle di bawah 30 detik.

| ID | Judul | Penanggung jawab | Dibantu | Prioritas | Tipe | Target | Fitur PRD |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [`T5-01` (#79)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/79) | Deploy stabil: migrasi dan seed di Neon, akun demo, dan mode demo | Delvin (BE1) | - | P0 | setup, handoff | 2027-01-01 | B1 |
| [`T5-02` (#80)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/80) | Uji flow utama di server deploy, lalu pesan yang sama tanpa AI | Semua | - | P0 | testing-eval | 2027-01-02 | B1–B10, A1–A9 |
| [`T5-03` (#81)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/81) | State memuat, kosong, dan error di semua layar, uji responsif, dan usability | Arya (Frontend) | - | P0 | testing-eval | 2027-01-02 | - |
| [`T5-04` (#82)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/82) | Runner evaluasi (npm run eval) dan putaran evaluasi v1 sampai v3 | Jeremy (LLM) | Felix (BE2) | P0 | testing-eval | 2027-01-01 | A1–A9 |
| [`T5-05` (#83)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/83) | Ukur dan percepat waktu dari Cari sampai 3 bundle (≤ 30 detik) di server deploy | Jeremy (LLM) | Felix (BE2) | P0 | testing-eval | 2027-01-02 | A2 |

---

## T6 (4 Jan): Evaluasi akhir dan video

Fitur P1 bila P0 lulus, naskah dan rekaman video, uji manual 8 kasus, evaluasi akhir di server deploy.

| ID | Judul | Penanggung jawab | Dibantu | Prioritas | Tipe | Target | Fitur PRD |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [`T6-01` (#84)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/84) | P1: data dan core tiket tempat wisata | Felix (BE2) | - | P1 | feature | 2027-01-03 | B5 |
| [`T6-02` (#85)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/85) | P1: endpoint tempat wisata dan item tiket wisata di rencana | Delvin (BE1) | - | P1 | feature | 2027-01-03 | B5, B6 |
| [`T6-03` (#86)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/86) | P1: halaman tiket wisata dan itinerary di Asisten | Arya (Frontend) | - | P1 | feature | 2027-01-03 | B5, A8 |
| [`T6-04` (#87)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/87) | P1: tool wisata dan saran itinerary | Jeremy (LLM) | - | P1 | feature | 2027-01-03 | A8 |
| [`T6-05` (#88)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/88) | P1: kapal laut (2–3 rute penyeberangan) | Felix (BE2) | - | P1 | feature | 2027-01-03 | B11 |
| [`T6-06` (#89)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/89) | Naskah video demo final (90 detik sampai 3 menit, sekali ambil) | Jeremy (LLM) | - | P0 | deliverable, handoff | 2027-01-03 | - |
| [`T6-07` (#90)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/90) | Uji manual 8 kasus wajib, evaluasi akhir di server deploy, dan reset data demo | Jeremy (LLM) | Delvin (BE1), Felix (BE2) | P0 | testing-eval | 2027-01-04 | A1–A9 |
| [`T6-08` (#91)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/91) | Latihan 3 kali dan rekam video demo final dari aplikasi ter-deploy | Arya (Frontend) | - | P0 | deliverable | 2027-01-04 | - |

---

## T7 (5-6 Jan): Pengumpulan

Poster, proposal, README, cek silang, code freeze, submit 5 Januari. Batas resmi 6 Januari 23.59 WIB.

| ID | Judul | Penanggung jawab | Dibantu | Prioritas | Tipe | Target | Fitur PRD |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [`T7-01` (#92)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/92) | Desain dan finalisasi poster digital lomba | Arya (Frontend) | Jeremy (LLM), Felix (BE2) | P1 | deliverable | 2027-01-05 | - |
| [`T7-02` (#93)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/93) | Tulis dan finalisasi Proposal Teknis (PDF, sitasi IEEE) | Jeremy (LLM) | Delvin (BE1), Felix (BE2), Arya (Frontend) | P0 | deliverable | 2027-01-05 | - |
| [`T7-03` (#94)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/94) | Tulis README 9 bagian di repositori publik dan uji langkah menjalankan | Delvin (BE1) | Semua | P0 | deliverable | 2027-01-05 | - |
| [`T7-04` (#95)](https://github.com/Jeremy-Kause/SOFTWAEEE/issues/95) | Cek silang akhir, code freeze, dan pengumpulan formulir lomba | Semua | - | P0 | deliverable | 2027-01-06 | - |

---

## Definisi Selesai (Definition of Done)

### Umum (Semua Tugas)
- [ ] Kode masuk `main` lewat *pull request* yang direview minimal 1 anggota lain
- [ ] `npm run typecheck` dan `npm test` lulus
- [ ] Kalau mengubah `apps/web`: `npm run lint -w web` dan `npm run build` lulus
- [ ] Berjalan di lokal; fitur P0 diuji ulang di aplikasi ter-*deploy* paling lambat 2 Januari
- [ ] Sudah dicoba oleh 1 anggota lain
- [ ] Perubahan bentuk data / perilaku agen ikut memperbarui dokumen (PRD, SPEC, ARCHITECTURE, API, SCHEMA, DATA) & skenario evaluasi
- [ ] Tidak ada rahasia di repositori; 100% data sintetis

### Tambahan per Peran
- **Backend & Data:** Semua fungsi `core` penghitung harga dan jadwal punya tes Vitest (termasuk edge case: bayi, anak, transit lintas WIB dan WITA, kamar, kursi terakhir), endpoint sesuai `Docs/API.md` dan `packages/contracts`, `npm run db:seed` deterministik, endpoint persetujuan dan PIN idempoten, bukan tool LLM, dan stok dikurangi dengan update bersyarat.
- **Frontend:** Data dari API sungguhan, state loading/empty/error lengkap, rapi di HP (~380px) & laptop, aksesibel lewat keyboard & berlabel, format rupiah dan zona waktu (WIB, WITA) konsisten, skenario Rina jalan tanpa bantuan developer.
- **LLM:** Tes lapis 1–3 lulus di setiap commit, evaluasi akhir memenuhi target PRD dengan pelanggaran keamanan `0` dan angka di jawaban yang bukan dari tool `0`, nama model & versi prompt tercatat di README, 8 kasus manual lolos di server deploy.
