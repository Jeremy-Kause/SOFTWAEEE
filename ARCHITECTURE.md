# ARCHITECTURE TRAVELWAEEE

Bagaimana TRAVELWAEEE dibangun. Apa yang dibangun ada di [Docs/PRD.md](./Docs/PRD.md) dan [SPEC.md](./SPEC.md). Rincian endpoint ada di [Docs/API.md](./Docs/API.md), rincian tabel dan aturan data di [Docs/ERD.md](./Docs/ERD.md).

## 1. Gambaran sistem

```mermaid
flowchart LR
    B[Halaman di browser] -->|hanya HTTP| A[apps/web/app/api]
    A -->|sesi| AU[Better Auth]
    A --> C[packages/core]
    A -->|/api/chat| AG[packages/agent]
    AG -->|8 tools| C
    AG -->|chats| D
    AG --> G[Gemini Flash]
    C --> D[packages/db]
    D --> P[(Postgres di Neon)]
```

- LLM memilih tool, backend menjalankannya. Semua harga, total, dampak, dan jadwal dihitung kode.
- Halaman manual dan tool agen memakai fungsi `core` yang sama.
- Agen tidak bisa membayar, menyetujui, menolak, atau mengembalikan dana. Itu hanya lewat tombol di layar.
- Satu aksi satu fungsi `core`: ambil data lewat `db`, hitung, simpan. Route dan tool memanggil fungsi yang sama, jadi tidak ada logika ganda.
- `core` hanya bergantung pada `db` dan `contracts`. Hitungan ditulis sebagai fungsi murni di file terpisah supaya bisa dites tanpa database.

## 2. Cakupan fitur

Nomor endpoint mengikuti API.md.

| Fitur PRD | Endpoint | Tabel utama | Modul `core` | Pemilik |
|---|---|---|---|---|
| Rencana sekali jalan | 7, 10, 11, 12 | `plans`, `plan_items`, `plan_passengers` | `bundles`, `pricing`, `plans` | Backend 2, Backend 1, LLM, Frontend |
| Perjalanan Saya | 9, 10, 21 | `plans`, `plan_items`, `plan_events` | `plans` | Backend 1, Frontend |
| Penjaga rencana | 19 | `disruptions`, `plan_items` | `guard`, `demo` | Backend 2, Backend 1 |
| Perbaikan rencana | 13 | `repair_options`, `repair_changes` | `repairs` | Backend 2, LLM, Frontend |
| Persetujuan dan pembaruan | 12, 14, 15, 16 | `payments`, `plan_events` | `payments` | Backend 1, Frontend |
| Akun demo | 2, 20 | `user`, `profiles` | `demo` | Backend 1 |
| Cari dan pesan | 3–6, 8 | katalog | `catalog` | Backend 2, Frontend |
| Langkah kerja agen | 17, 18 | `chats` | (`packages/agent`) | LLM, Frontend |

> **2 Januari 2027:** perjalanan beberapa kota, wisata opsional, katalog 18 kota, dan halaman pencarian terpisah per layanan sudah aktif. Yang masih kurang ada di [SPEC.md](./SPEC.md#8-kode-yang-belum-selaras) bagian 8.

## 3. Folder

Folder yang belum ada dibuat saat file pertamanya ditulis. File baru mulai dari [templates/](./templates/).

```
apps/web/
  app/api/<path di API.md>/route.ts   satu route per endpoint
  app/login/                          Masuk
  app/plan/new/                       Buat Rencana (menu Asisten AI)
  app/trips/ dan app/trips/[planId]/  Perjalanan Saya
  app/trips/[planId]/tickets/         Tiket
  app/trips/[planId]/repair/          Perbaikan
  app/trips/[planId]/confirm/         Konfirmasi (isi atau sebelum/sesudah, lalu PIN)
  app/search/[kind]/                  Cari dan pesan (menu Katalog): trains, flights, buses, hotels, attractions
  components/{auth,confirm,home,layout,plan,trip,repair,chat,search,ui}/
  hooks/use-<nama>.ts
  lib/                                auth, pemanggil /api, draf pilihan sendiri, format tampilan
  assets/                             foto latar halaman
  public/images/                      peta Jawa dan ilustrasi wisata, hotel, dan kendaraan
packages/
  contracts/src/                      skema Zod, satu file per bidang (lihat bawah)
  core/src/<modul>/                   tabel di bawah
  db/                                 skema Prisma, migrasi, seed, data induk katalog per jenis di data/
  agent/src/{llm,tools}/              satu tool per file; loop agen di stream-agent.ts
  evals/                              skenario dan evaluasi agen
tests/<area>/                         lihat tests/README.md
templates/                            contoh awal route, tool, dan test
```

| File `contracts/src` | Isi |
|---|---|
| `fields.ts` | Jenis kolom bersama: tanggal, uang, PIN, moda |
| `response.ts` | Bentuk jawaban dan kode error |
| `account.ts`, `catalog.ts`, `plan.ts`, `repair.ts`, `chat.ts`, `demo.ts` | Request dan response per bidang |
| `tools.ts` | Masukan 8 tool agen |
| `endpoints.ts`, `openapi.ts` | Daftar 21 endpoint dan pembuat `openapi.yml` |

| Modul `core` | Tanggung jawab | Pemilik |
|---|---|---|
| `catalog` | Cari kota, transportasi, kamar, dan wisata; sisa kursi yang bisa dijual | Backend 2 |
| `pricing` | Orang yang dihitung, jumlah kamar, total, selisih biaya | Backend 2 |
| `bundles` | Susun 1 bundle yang jadwalnya cocok dan masuk budget, untuk satu atau beberapa kota | Backend 2 |
| `guard` | Tandai pesanan terdampak (ERD.md, aturan 2–4) | Backend 2 |
| `repairs` | Susun 1 rekomendasi dan sampai 2 alternatif | Backend 2 |
| `plans` | Buat, baca, dan ubah rencana; penumpang; riwayat | Backend 1 |
| `payments` | Bayar, setujui atau tolak perbaikan, refund, PIN, saldo | Backend 1 |
| `demo` | Simulasi gangguan dan ulang demo | Backend 1 |
| `clock.ts` | Waktu "sekarang" (`DEMO_NOW`) dan jam server | Backend 1 |

Nama fungsi `core` yang dipanggil route dan tool. Fungsi milik pengguna menerima `userId` dari sesi sebagai argumen pertama.

| Endpoint | Fungsi | Modul |
|---|---|---|
| 2 | `getProfile` (sudah ada) | `payments` |
| 3 | `listCities` (sudah ada) | `catalog` |
| 4 | `searchTransports` (sudah ada) | `catalog` |
| 5 | `searchHotels` (sudah ada) | `catalog` |
| 6 | `searchAttractions` (sudah ada) | `catalog` |
| 7 | `createBundle` (sudah ada) | `bundles` |
| 8 | `createPlan` (sudah ada) | `plans` |
| 9 | `listPlans` (sudah ada) | `plans` |
| 10 | `getPlan` (sudah ada) | `plans` |
| 11 | `updatePlan` (sudah ada) | `plans` |
| 12 | `payPlan` (sudah ada) | `payments` |
| 13 | `createRepairs` (sudah ada) | `repairs` |
| 14 | `approveRepair` (sudah ada) | `payments` |
| 15 | `rejectRepairs` (sudah ada) | `payments` |
| 16 | `refundPlan` (sudah ada) | `payments` |
| 19 | `disruptPlan` (sudah ada) | `demo` |
| 20 | `resetDemo` (sudah ada) | `demo` |
| 21 | `deletePlan` (sudah ada) | `plans` |

Aturan:

- Halaman hanya mengambil data lewat `/api`; tidak mengimpor `db` atau `agent`. `contracts` boleh.
- Route tipis: cek sesi, validasi dengan Zod, panggil `core` atau `agent`, kirim jawaban.
- Tool tipis: skema dari `contracts`, panggil `core`, hasil ringkas (maksimal 5 kandidat).

## 4. Teknologi

| Bagian | Pilihan |
|---|---|
| Web | Next.js 16 (App Router), TypeScript, Tailwind CSS 4, shadcn/ui |
| Runtime | Node.js 22.12 atau lebih baru, npm workspaces |
| Database | Postgres di Neon, Prisma 7 |
| Login | Better Auth (email dan password akun demo) |
| PIN | Hash dan cek dengan `better-auth/crypto`, tanpa dependency tambahan |
| Agen | Vercel AI SDK 7 (`ai`, `@ai-sdk/google`), `@ai-sdk/react` di halaman |
| Model | Gemini Flash, nama persisnya di `GEMINI_MODEL` |
| Validasi dan tes | Zod 4, Vitest |
| Deploy | Vercel |

## 5. API dan login

- Semua endpoint menjawab `{ status, message, data }`. Pengecualiannya hanya stream `/api/chat`.
- Login di `/api/auth/*`. `withSession` di `apps/web/lib/session.ts` membaca sesi dengan `auth.api.getSession({ headers: request.headers })`; `userId` hanya berasal dari sana.
- Data milik akun lain dijawab `NOT_FOUND`.
- Error untuk pengguna dilempar sebagai `AppError(code, message, details?)` dari `core`. `withErrors` di `apps/web/lib/api-route.ts` mengubahnya menjadi jawaban; error lain dicatat di server dan dijawab `INTERNAL_ERROR`. Route yang butuh login memakai `withSession`, yang sudah mencakup keduanya.
- Skema request, response, dan kode error ada di `packages/contracts`. [Docs/openapi.yml](./Docs/openapi.yml) dibuat darinya dengan `npm run openapi`; jangan diedit dengan tangan.

## 6. Alur agen

1. Halaman mengirim `{ chatId, planId, message }` ke `POST /api/chat`.
2. Server memuat riwayat dari `chats`, lalu menjalankan agen, maksimal 15 langkah per giliran.
3. Yang dikirim ke halaman: `text`, `tool-<nama>` (langkah kerja), dan `data-plan` berisi `planId`. Halaman lalu mengambil `GET /api/plans/:planId`.
4. Pesan dan langkah disimpan kembali ke `chats`.
5. Agen berhenti setelah bundle atau pilihan perbaikan tersimpan. Pengguna bertindak lewat tombol.

Langkah 2 sampai 4 dikerjakan `sendChatMessage` (memakai `streamAgent({ model, userId, messages })`) dari `@buywaee/agent`, dan riwayatnya dimuat lewat `getChat`. Hasil `sendChatMessage` berupa stream yang siap dikirim route.

| Tool | Endpoint setara |
|---|---|
| `list_cities` | 3 |
| `search_transports` | 4 |
| `search_hotels` | 5 |
| `search_attractions` | 6 |
| `create_bundle` | 7 |
| `get_plan` | 10 |
| `update_plan` | 11 |
| `create_repairs` | 13 |

- `userId` untuk tool diambil dari sesi oleh server, bukan argumen dari model.
- Error tool dikembalikan ke agen sebagai data `{ error: { code, message } }`. Isi error yang tidak dikenal hanya dicatat di server, karena hasil tool juga sampai ke browser.
- Nama penumpang dan riwayat rencana tidak dikirim ke model.
- `createBundle`, `getPlan`, `updatePlan`, dan `createRepairs` sudah disambungkan lewat `corePlanFunctions` di `tools/plan-functions.ts`: `updatePlan` memakai `actor` `"AGENT"`, dan `createRepairs` diikuti `getPlan` karena fungsi `core`-nya hanya mengembalikan pilihannya.
- Teks hotel dan tempat wisata diperlakukan sebagai data, bukan perintah.
- System prompt disimpan berversi di `packages/agent/src/prompts/` (aktif: `v4`, mencakup perencanaan satu dan beberapa kota serta gangguan/perbaikan) dan dirakit lewat `buildSystemPrompt`.
- Perjalanan beberapa kota disusun dengan **satu** panggilan `create_bundle` memakai `legs`. Mencari transportasi dan hotel semua ruas, lalu memilih kombinasi termurah yang menyambung, dikerjakan `core` dalam satu langkah, jadi agen tidak merangkai jadwal sendiri.
- `list_cities` dan `search_hotels` tidak mengirim koordinat dan deskripsi hotel ke model.
- Di AI SDK 7 pakai `createUIMessageStreamResponse` dengan `toUIMessageStream`.

## 7. Pembayaran dan perbaikan

Wajib dipenuhi oleh `payments`:

1. **Satu transaksi.** Perubahan pesanan, stok, saldo, dan riwayat berhasil bersama atau batal bersama.
2. **Status diubah dulu dengan update bersyarat** (rencana `DRAFT`, pilihan `PROPOSED`), supaya dua klik tidak membayar dua kali.
3. **Hitungan salah PIN disimpan di luar transaksi yang dibatalkan.** Tiga kali salah terkunci 15 menit.
4. **`expectedTotal` dicocokkan** dengan hitungan server; beda berarti `PRICE_CHANGED`.
5. **Stok dikurangi bersyarat** dan kursi yang ditahan pilihan lain tidak dijual (ERD.md, aturan 7 dan 11).
6. **Batas waktu memakai jam server**, bukan `DEMO_NOW`: `expiresAt` pilihan, kunci PIN, dan sesi. Waktu di contoh API.md hanya ilustrasi.

## 8. Data

- Tabel mengikuti ERD.md: 17 tabel aplikasi ditambah 4 tabel Better Auth.
- Uang `Int` rupiah. ID katalog berupa teks yang mudah dibaca, ID transaksi UUID.
- Waktu disimpan UTC. API mengirim jam lokal kotanya beserta zonanya (`+07:00` WIB, `+08:00` WITA, `+09:00` WIT), dan halaman menampilkannya apa adanya. Waktu riwayat dan batas tahan memakai WIB.
- Katalog dibuat generator tanpa angka acak dari data induk di `packages/db/data`. Mana yang asli, mana yang contoh, sumbernya, dan daftar yang wajib ada untuk demo tercatat di ERD.md.
- `npm run db:seed` mengisi database kosong, atau menambah katalog yang belum ada tanpa menimpa stok, harga, akun, dan rencana.
- Nomor identitas (NIK, paspor) tidak disimpan.
- Peralihan dari skema lama: tambah migrasi baru yang menghapus tabel lama. Migrasi yang sudah ada tidak diubah.

## 9. Lingkungan

| Lingkungan | Database | API key Gemini |
|---|---|---|
| Pengembangan | Neon, branch `dev` | Milik tiap anggota |
| Evaluasi | Neon, branch terpisah yang di-reset tiap skenario | Milik tiap anggota |
| Demo | Neon, branch utama; aplikasi di Vercel | Key baru khusus demo |

- Neon: `DATABASE_URL` memakai koneksi *pooled* (host berisi `-pooler`), `DIRECT_URL` koneksi langsung, keduanya `sslmode=require`. Jalankan `npm run db:migrate` (isinya `prisma migrate deploy`), lalu `npm run db:seed`. Migrasi baru dibuat dengan `npx prisma migrate dev` di `packages/db`, hanya terhadap branch `dev`, karena perintah itu bisa mereset database. Aplikasi memakai `DATABASE_URL`, migrasi memakai `DIRECT_URL`.
- Variabel: `DATABASE_URL`, `DIRECT_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `DEMO_MODE`, `DEMO_NOW`. File `.env` tidak pernah di-commit.
- Kuota Gemini gratis dihitung per project Google. Tiap anggota memakai project sendiri, demo memakai project terpisah dengan satu cadangan yang ditukar manual di Vercel. Saat kuota habis, tampilkan pesan yang jelas.

## 10. CI/CD dan deploy

| Tahap | Yang jalan | Diatur di |
|---|---|---|
| Sebelum commit | `npm run check`: test (termasuk kontrak API, `openapi.yml`, dan peta kode), cek tipe, lint | `.githooks/pre-commit` |
| Pull request dan `main` | Job paralel `check` (`test`, `typecheck`, `lint`) dan `build`; run PR lama dibatalkan otomatis agar tidak menumpuk | `.github/workflows/ci.yml` |
| `main` berubah | Deploy otomatis oleh Vercel (`ignoreCommand` melewati build saat hanya dokumen/test/evals/CI berubah) | Pengaturan Vercel & `apps/web/vercel.json` |

- Vercel dengan **Root Directory** `apps/web`; variabel diisi di pengaturan Vercel. Fungsi dijalankan di Singapura (`apps/web/vercel.json`), satu wilayah dengan Neon.
- Migrasi Neon tidak ikut otomatis; jalankan sebelum merge yang mengubah skema.
- Request di Vercel punya batas waktu. Target bundle atau perbaikan tampil maksimal 30 detik.
- Alur utama sudah jalan di aplikasi ter-deploy paling lambat 2 Januari 2027, dan bisa diakses sampai 19 Januari 2027.
- Compute Neon bisa tertidur. Buka aplikasi sekali sebelum merekam video dan sebelum penjurian.

## 11. Keadaan sekarang dan urutan pengerjaan

**Sudah ada (2 Januari 2027):** kerangka paket, seluruh 21 endpoint (1–21), login Better Auth, modul `clock`, `pricing`, `catalog`, `bundles`, `plans`, `guard`, `repairs` (`createRepairs`), `demo` (`disruptPlan`, `resetDemo`), dan `payments` (`getProfile`, `verifyPin`, `payPlan`, `approveRepair`, `rejectRepairs`, `refundPlan`) di `core`, agen AI dengan 8 tool (keempat tool rencana sudah terhubung) dan prompt `v4`, runner evaluasi agen (`npm run eval`), seluruh halaman web utama, kontrak Zod dan `openapi.yml`, skema Prisma sesuai ERD.md beserta seed, test otomatis, CI, dan cek sebelum commit.

Urutan yang disarankan, satu alur penuh dulu:

1. Skema Prisma dan seed sesuai ERD.md (Backend 1, Backend 2). Sudah.
2. Cari, susun bundle, bayar (Backend 2, Backend 1, Frontend). Sudah.
3. Simulasi gangguan, tandai terdampak, susun perbaikan, setujui (Backend 2, Backend 1, Frontend). `guard`, `createRepairs`, dan UI sudah; route & fungsi `payments`/`demo` belum.
4. `/api/chat` dan prompt agen (LLM). Sudah.
5. Uji alur utama di aplikasi ter-deploy, 10 skenario uji, lalu video.
