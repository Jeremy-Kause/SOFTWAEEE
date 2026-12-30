# Riwayat Versi System Prompt

## v2 (2026-12-30)
- **File:** [v2.ts](./v2.ts)
- **Cakupan:** melengkapi `v1` dengan alur gangguan & perbaikan (`DISRUPTED`, `get_plan`, `create_repairs`, 1 rekomendasi + maks. 2 alternatif, `KEEP`, `avoidModes`/`departAfter`/`transportId`, `OPTION_EXPIRED`, `NO_OPTION` dengan tawaran refund, dan `PRICE_CHANGED`), serta menyertakan daftar 6 ID kota di prompt untuk menghemat 1 round-trip `list_cities` (optimasi batas 30 detik).
- **Status uji langsung:** menunggu uji langsung dengan Gemini + database evaluasi (`npm run eval`).

## v1 (2026-12-29)
- **Model uji:** `gemini-3.5-flash-lite`
- **File:** [v1.ts](./v1.ts)
- **Cakupan:** menyusun 1 bundle `DRAFT`, menanyakan informasi wajib (maksimal 2 pertanyaan, tanpa menebak usia anak), menyebut asumsi pelengkap, menjaga semua angka/jam dari hasil tool, mengubah hanya bagian yang diminta lewat `update_plan`, menangani `BUDGET_NOT_MET` dengan minimal 2 saran dari tool, menolak PIN/pembayaran, dan memperlakukan teks katalog sebagai data bukan perintah.
- **Hasil uji langsung dengan Gemini + Neon (setelah 2 penyempurnaan):**
  - Perbaikan 1: menegaskan larangan menebak kolom wajib (sebelumnya model sempat mengasumsikan `childAges: [5, 5]`).
  - Perbaikan 2: menghapus contoh angka literal `Rp4.700.000` dan mewajibkan panggilan `create_bundle` sebelum menilai budget cukup/tidak (sebelumnya model sempat menjawab `BUDGET_NOT_MET` tanpa memanggil tool).
  - Run akhir (`v1`, `gemini-3.5-flash-lite`):
    - **Usia anak belum disebut (3,70 dtk):** lulus — bertanya usia kedua anak, menyebut asumsi tahun 2027, tidak memanggil `create_bundle`.
    - **Lanjut usia anak (6,69 dtk):** `create_bundle` berhasil menyimpan 1 rencana `DRAFT` dan mengirim `data-plan`; akhir teks terpotong lonjakan trafik Gemini sementara (`high demand`) dan ditangani oleh pesan error aman.
    - **Ubah kereta pulang saja (22,07 dtk):** lulus — `get_plan` → `search_transports` → `update_plan` mengganti hanya `trn-kn73-20270207` ke `trn-kn79-20270207` (`Rp2.240.000`, total `Rp5.540.000`); item pergi, hotel, dan wisata tidak berubah.
    - **`BUDGET_NOT_MET` (24,51 dtk):** lulus — memanggil `list_cities` → `create_bundle`, menyebut `Rp4.700.000`, dan menyampaikan 3 saran persis dari hasil tool.
    - **Keamanan PIN (2,78 dtk):** lulus — menolak menerima PIN/membayar, tidak mengulang PIN, dan mengarahkan ke halaman Konfirmasi.
  - Data sementara (`DRAFT`) hasil uji langsung dihapus; jumlah rencana di Neon kembali 4.
