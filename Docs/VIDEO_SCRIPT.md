# Naskah Video Demo TRAVELWAEEE (`T5-01`)

- **Durasi target:** 2 menit 15 detik (syarat lomba: 90 detik – 3 menit, satu kali rekam / *one-take*).
- **Akun demo:** Keluarga Rina (`demo1@travelwaee.test` / `demo12345`, PIN `123456`).
- **Persiapan sebelum rekam:**
  1. Buka aplikasi ter-deploy sekali agar compute Neon tidak tertidur (`ARCHITECTURE.md` bagian 10).
  2. Klik **Ulang Simulasi (`POST /api/demo/reset`)** agar saldo dan rencana awal bersih.
  3. Siapkan teks prompt di clipboard agar mengetik cepat dan bebas salah ketik.

---

## Alur Rekaman & Narasi

### 1. Pembuka & Masalah (0:00 – 0:20)
- **Layar:** Halaman Beranda / Masuk (`/login`), klik masuk cepat sebagai **Keluarga Rina (`demo1@travelwaee.test`)**.
- **Narasi:**
  > "Merencanakan liburan keluarga itu bukan cuma beli satu tiket—kereta, hotel, dan tiket wisata saling bergantung. Begitu satu kereta batal, keluarga harus cek ulang check-in hotel, jadwal wisata, dan hitung selisih biaya sendiri. Ini TRAVELWAEEE, agen AI dari tim SOFTWAEEE yang menyusun satu bundle liburan keluarga lalu menjaganya sampai pulang."

### 2. Rencana Sekali Jalan + Pemanggilan Tool + Titik Persetujuan (0:20 – 1:05)
- **Layar:** Buka **Buat Rencana** (`/plan/new`), kirim kalimat pertama:
  `Aku mau liburan ke Jogja bareng suami dan 2 anak dari Jakarta naik kereta, 5–7 Februari. Budget 6 juta, mau nginap dekat Malioboro.`
- **Layar:** Tunjukkan agen bertanya usia kedua anak (maksimal 2 pertanyaan, tidak menebak usia anak). Balas:
  `Anakku umur 8 dan 5 tahun.`
- **Layar:** Tunjukkan langkah kerja agen (`tool-create_bundle`) muncul di panel chat, lalu kartu bundle `DRAFT` tampil di sisi preview (KN 72, Griya Malioboro, Taman Sari, KN 73 — total **Rp4.700.000**, di bawah budget Rp6.000.000).
- **Layar (opsional cepat):** Klik **Konfirmasi & Bayar** (`/trips/[planId]/confirm`), tunjukkan data penumpang & input PIN `123456`, lalu bayar.
- **Narasi:**
  > "Agen tidak menebak usia anak karena anak 3 tahun ke atas mendapat kursi dan harga penuh. Setelah dijawab, agen memanggil tool backend untuk menyusun satu bundle termurah yang jadwalnya cocok dan masuk budget. Semua angka berasal dari backend, bukan karangan LLM, dan agen berhenti di sini—tidak ada yang dibayar sebelum keluarga mengonfirmasi dengan PIN."

### 3. Simulasi Gangguan & Perbaikan Rencana (1:05 – 1:55)
- **Layar:** Buka **Perjalanan Saya** (`/trips/[planId]`), tunjukkan rencana `ACTIVE` dengan semua pesanan aman. Klik tombol **Simulasi Gangguan** (batalkan kereta pergi KN 72 hari Jumat).
- **Layar:** Masuk ke halaman **Perbaikan** (`/trips/[planId]/repair`). Tunjukkan status item: kereta pergi `DISRUPTED`, hotel & wisata `AFFECTED` beserta alasannya, sementara kereta pulang `KN 73` tetap `ACTIVE`.
- **Layar:** Tunjukkan langkah kerja agen (`get_plan` → `create_repairs`), lalu muncul **1 rekomendasi** (`CHEAPEST`: Bus SL 72, kembali Rp200.000) dan **2 alternatif** (`FASTEST` pesawat, `COMFORTABLE` kereta Sabtu) lengkap dengan timer tahan kursi **15 menit**.
- **Layar (uji filter):** Ketik di chat perbaikan: `Jangan naik bus, cari pilihan lain.` Tunjukkan agen memanggil `create_repairs` dengan `avoidModes: ["BUS"]` dan opsi bus hilang, tersisa 2 pilihan yang layak.
- **Narasi:**
  > "Saat kereta pergi dibatalkan, sistem penjaga langsung menandai hotel dan tiket wisata yang ikut terdampak, sambil menjaga kereta pulang tetap aman. Agen lalu menyusun 1 rekomendasi dan sampai 2 alternatif dengan selisih biaya terhitung di backend, dan menahan kursinya 15 menit. Kalau keluarga menolak bus, agen menyusun ulang pilihannya tanpa menyentuh pesanan apa pun."

### 4. Persetujuan Akhir dengan PIN & Penutup (1:55 – 2:15)
- **Layar:** Pilih salah satu opsi perbaikan → masuk ke halaman **Konfirmasi** (`/trips/[planId]/confirm?mode=repair...`), sorot perbandingan **Sebelum vs Sesudah** + selisih biaya, isi **PIN `123456`**, dan konfirmasi.
- **Layar:** Kembali ke **Perjalanan Saya**, tunjukkan tiket baru `ACTIVE` dan riwayat perubahan (`plan_events`).
- **Narasi:**
  > "Setelah keluarga memeriksa rencana sebelum dan sesudah serta memasukkan PIN, seluruh perubahan diterapkan dalam satu transaksi atomik. Rencana kembali aktif dan terus dijaga sampai pulang. Terima kasih."
