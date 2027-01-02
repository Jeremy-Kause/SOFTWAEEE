# ERD TRAVELWAEEE

Susunan data untuk satu alur: susun 1 bundle, bayar, simpan sebagai rencana, jaga, lalu perbaiki saat ada gangguan. Endpoint yang memakai data ini ada di [API.md](./API.md).

> **Usulan Revisi Skema v2 (30 Desember 2026 — Opsi C):** memuat dukungan **multi-kota** (`plan_stops`, `legSequence`) dan **detail transportasi per moda** di `transports` (untuk endpoint terpisah `/api/trains`, `/api/flights`, `/api/buses`). Menunggu kesepakatan tim sebelum migrasi baru dibuat; skema yang sedang berjalan di database masih v1 (17 tabel aplikasi).

Database: Postgres di Neon, diakses dengan Prisma 7. Login: Better Auth.

Ada 17 tabel aplikasi (v1 aktif) — **18 tabel aplikasi pada usulan v2** dengan penambahan `plan_stops` — dalam 3 kelompok, ditambah 4 tabel yang dikelola Better Auth (`user`, `session`, `account`, `verification`):

| Kelompok | Tabel | Siapa yang mengisi |
| --- | --- | --- |
| Katalog | `cities`, `stations`, `transports`, `hotels`, `rooms`, `room_nights`, `attractions` | Data sintetis dari seed. Tidak ada halaman CRUD |
| Rencana | `profiles`, `plans`, `plan_stops` *(v2)*, `plan_passengers`, `plan_items`, `payments`, `plan_events`, `chats` | Pengguna dan agen lewat API |
| Penjaga | `disruptions`, `repair_options`, `repair_changes` | Tombol simulasi dan agen |

## Diagram

```mermaid
erDiagram
    cities ||--o{ stations : punya
    cities ||--o{ hotels : punya
    cities ||--o{ attractions : punya
    cities ||--o{ plans : "asal dan tujuan"
    stations ||--o{ transports : "asal dan tujuan"
    hotels ||--|{ rooms : punya
    rooms ||--|{ room_nights : "tersedia per malam"

    user ||--|| profiles : "akun Better Auth"
    profiles ||--o{ plans : membuat
    profiles ||--o{ chats : memulai
    plans ||--o{ chats : dibahas
    plans ||--o{ plan_stops : "kota singgah (v2)"
    cities ||--o{ plan_stops : disinggahi
    plans ||--o{ plan_passengers : diikuti
    plans ||--|{ plan_items : berisi
    plans ||--o{ payments : dibayar
    plans ||--o{ plan_events : dicatat

    transports |o--o{ plan_items : dipesan
    rooms |o--o{ plan_items : dipesan
    attractions |o--o{ plan_items : dipesan
    plan_items |o--o{ plan_items : "bergantung pada"

    plan_items ||--o{ disruptions : terganggu
    disruptions ||--o{ repair_options : diperbaiki
    repair_options ||--|{ repair_changes : berisi
    plan_items ||--o{ repair_changes : diubah
    transports |o--o{ repair_changes : pengganti
    repair_options |o--o{ payments : "selisih biaya"

    cities {
        string id PK
        string name
    }
    stations {
        string id PK
        string cityId FK
        string name
        enum type
    }
    transports {
        string id PK
        enum mode
        string operator
        string code
        string class
        string originId FK
        string destinationId FK
        datetime departAt
        datetime arriveAt
        int price
        int seatsLeft
        string_array facilities "v2"
        int cabinBaggageKg "v2 PLANE"
        int checkedBaggageKg "v2 PLANE"
        string seatLayout "v2 TRAIN/BUS"
        string boardingPoint "v2 BUS"
    }
    hotels {
        string id PK
        string cityId FK
        string name
        string area
        int stars
        string description
        string_array facilities
        string checkInTime
        string checkOutTime
        int changeFee
    }
    rooms {
        string id PK
        string hotelId FK
        string name
        int capacity
    }
    room_nights {
        string roomId PK, FK
        date date PK
        int price
        int roomsLeft
    }
    attractions {
        string id PK
        string cityId FK
        string name
        string description
        int price
        string openTime
        string closeTime
        int_array closedDays
    }
    profiles {
        uuid id PK, FK
        string fullName
        int balance
        string pinHash
        int pinAttempts
        datetime pinLockedUntil
    }
    plans {
        uuid id PK
        uuid userId FK
        string originCityId FK
        string destinationCityId FK
        string title
        date startDate
        date endDate
        int adults
        int_array childAges
        int budget
        string summary
        enum status
        datetime createdAt
    }
    plan_stops {
        uuid id PK
        uuid planId FK
        int sequence
        string cityId FK
        date arrivalDate
        date departureDate
        int nights
    }
    plan_passengers {
        uuid id PK
        uuid planId FK
        string fullName
        int age
    }
    plan_items {
        uuid id PK
        uuid planId FK
        uuid dependsOnItemId FK
        int legSequence "v2 default 1"
        enum type
        string transportId FK
        string roomId FK
        string attractionId FK
        datetime startAt
        datetime endAt
        int quantity
        int price
        enum status
        string statusReason
        string bookingCode
    }
    payments {
        uuid id PK
        uuid planId FK
        uuid repairOptionId FK
        enum type
        int amount
        datetime createdAt
    }
    plan_events {
        uuid id PK
        uuid planId FK
        enum actor
        string message
        datetime createdAt
    }
    chats {
        uuid id PK
        uuid userId FK
        uuid planId FK
        json messages
        datetime updatedAt
    }
    disruptions {
        uuid id PK
        uuid planItemId FK
        enum type
        int delayMinutes
        string reason
        enum status
        datetime createdAt
    }
    repair_options {
        uuid id PK
        uuid disruptionId FK
        enum label
        boolean isRecommended
        string reason
        string_array notes
        int priceDiff
        enum status
        datetime expiresAt
    }
    repair_changes {
        uuid id PK
        uuid optionId FK
        uuid planItemId FK
        enum action
        string transportId FK
        datetime startAt
        datetime endAt
        int newPrice
        int fee
    }
```

## Katalog

Uang selalu rupiah bulat. Semua waktu memakai WIB, karena rute lomba hanya di Pulau Jawa.

| Tabel | Isi satu baris | Yang perlu diperhatikan |
| --- | --- | --- |
| `cities` | Satu kota | ID mudah dibaca, misalnya `yogyakarta` |
| `stations` | Satu stasiun, bandara, atau terminal | `type`: `TRAIN`, `PLANE`, `BUS` |
| `transports` | Satu keberangkatan pada satu tanggal, dengan satu kelas | `mode`: `TRAIN`, `BUS`, `PLANE`. `price` per orang. Hanya perjalanan langsung. **Tetap 1 tabel fisik** agar FK `transportId` dan transaksi stok tunggal; pada usulan v2 ditambah kolom nullable khusus moda (`facilities`, `cabinBaggageKg`, `checkedBaggageKg`, `seatLayout`, `boardingPoint`) yang diproyeksikan oleh `/api/trains`, `/api/flights`, dan `/api/buses` |
| `hotels` | Satu hotel | `changeFee` adalah biaya sekali ubah tanggal menginap |
| `rooms` | Satu tipe kamar | `capacity` dipakai untuk menghitung jumlah kamar |
| `room_nights` | Satu tipe kamar pada satu malam | Menginap 2 malam berarti memakai 2 baris. Kamar tersedia kalau semua malamnya tersedia |
| `attractions` | Satu tempat wisata | `price` per orang. `closedDays` berisi hari tutup, 0 = Minggu |

## Rencana

### `plans`

Satu baris adalah satu rencana, dari bundle agen maupun pesanan manual.

- `originCityId` adalah kota keberangkatan awal; `destinationCityId` adalah kota tujuan utama (atau kota singgah terakhir sebelum pulang pada multi-kota agar tetap kompatibel dengan v1).
- Pada usulan v2, daftar kota singgah berurutan disimpan di tabel `plan_stops` (`id`, `planId`, `sequence`, `cityId`, `arrivalDate`, `departureDate`, `nights`).
- `status`: `DRAFT` (belum dibayar), `ACTIVE` (sudah dibayar dan dijaga), `DISRUPTED` (ada gangguan yang belum selesai).
- `childAges` berisi usia anak, misalnya `[8, 5]`. Kosong untuk perjalanan solo/dewasa saja.
- `summary` adalah alasan singkat dari agen. Kosong untuk pesanan manual.
- Total harga tidak disimpan. Nilainya selalu dihitung dari `plan_items` yang tidak berstatus `REPLACED` atau `CANCELED`.

### `plan_items`

Satu baris adalah satu pesanan di dalam rencana. Tabel ini menjadi dasar penjagaan.

- `type`: `TRANSPORT`, `HOTEL`, `ATTRACTION`. Hanya satu dari `transportId`, `roomId`, `attractionId` yang diisi, sesuai `type`.
- `legSequence` *(usulan v2, default `1`)* menandai nomor segmen perjalanan (misalnya `1` untuk Jogja→Jakarta + hotel Jakarta, `2` untuk Jakarta→Surabaya + hotel Surabaya, `3` untuk Surabaya→Jogja).
- `dependsOnItemId` menunjuk pesanan yang harus berjalan dulu. Pada 1 kota, hotel, wisata, dan transportasi pulang menunjuk ke transportasi pergi. Pada multi-kota *(usulan v2)*, rantai berjalan per segmen: hotel/wisata kota `k` dan transportasi segmen `k+1` bergantung pada transportasi segmen `k`.
- `startAt` dan `endAt` adalah jam berangkat dan tiba, check-in dan check-out, atau jam kunjungan.
- `quantity` adalah jumlah kursi, kamar, atau tiket. `price` adalah total harga pesanan itu, dikunci saat dibayar.
- `status`:

| Status | Arti |
| --- | --- |
| `ACTIVE` | Aman |
| `DISRUPTED` | Sumber gangguan, misalnya kereta yang dibatalkan |
| `AFFECTED` | Ikut terdampak. Alasannya ada di `statusReason` |
| `REPLACED` | Sudah diganti pesanan lain, disimpan sebagai riwayat |
| `CANCELED` | Dibatalkan dan dananya dikembalikan |

### Tabel pendukung

| Tabel | Kegunaan |
| --- | --- |
| `profiles` | ID sama dengan `user.id` Better Auth. PIN disimpan sebagai hash |
| `plan_passengers` | Nama dan usia saat berangkat. NIK dan nomor paspor tidak disimpan |
| `payments` | `type`: `PAYMENT` atau `REFUND`. `repairOptionId` diisi kalau berasal dari perbaikan |
| `plan_events` | Riwayat yang dilihat pengguna, misalnya "Bundle dibayar" atau "Kereta diganti bus". `actor`: `USER`, `AGENT`, `SYSTEM` |
| `chats` | Satu percakapan. `messages` menyimpan seluruh pesan, termasuk langkah kerja agen |

## Penjaga

| Tabel | Isi satu baris | Nilai enum |
| --- | --- | --- |
| `disruptions` | Satu gangguan pada satu pesanan transportasi. `delayMinutes` hanya diisi untuk keterlambatan | `type`: `CANCELED`, `DELAYED`. `status`: `OPEN`, `RESOLVED` |
| `repair_options` | Satu pilihan perbaikan. Maksimal 3 yang berstatus `PROPOSED` per gangguan, dan tepat satu `isRecommended` | `label`: `CHEAPEST`, `FASTEST`, `COMFORTABLE`, `MANUAL`, `KEEP`. `status`: `PROPOSED`, `APPROVED`, `REJECTED` |
| `repair_changes` | Satu pesanan yang diubah oleh pilihan itu. Pesanan yang tidak berubah tidak ditulis | `action`: `REPLACE` (ganti transportasi), `UPDATE` (ubah jadwal pesanan yang sama) |

Gangguan ditempel ke `plan_items`, bukan ke `transports`. Dengan begitu simulasi satu juri tidak merusak rencana akun lain.

## Aturan data

Semua aturan ini dihitung backend, bukan oleh agen.

1. **Orang yang dihitung.** Usia 3 tahun ke atas membayar penuh dan mendapat kursi. Di bawah 3 tahun gratis dan dipangku. Mendukung 1–6 penumpang (solo maupun keluarga). Aturan ini sama untuk semua moda supaya sederhana.
2. **Pesanan terdampak saat transportasi dibatalkan.** Pesanan yang bergantung padanya (`dependsOnItemId`, termasuk segmen berikutnya pada multi-kota v2 secara berantai) ditandai `AFFECTED` kalau `startAt`-nya lebih awal dari jam tiba yang lama + 24 jam.
3. **Pesanan terdampak saat transportasi terlambat.** Jam tiba baru = `endAt` + `delayMinutes`.
   - Hotel di kota tujuan segmen itu terdampak kalau jam tiba baru lewat pukul 18.00 di hari check-in.
   - Wisata dan transportasi segmen berikutnya terdampak kalau jam tiba baru + 60 menit melewati `startAt`-nya.
4. **Gangguan pada transportasi segmen terakhir (pulang)** tidak menandai pesanan lain, karena tidak ada yang bergantung padanya.
5. **Selisih biaya.** `priceDiff` = jumlah (`newPrice` − harga lama + `fee`) dari semua perubahan. Nilai minus berarti uang kembali. Tiket lama yang diganti karena gangguan dikembalikan 100%.
6. **Mengubah tanggal hotel** dikenai `changeFee`, dan malam yang tidak dipakai tidak dikembalikan. Mengubah tanggal wisata gratis.
7. **Kursi pengganti ditahan 15 menit** tanpa tabel tambahan. Kursi yang bisa dijual = `seatsLeft` − kursi pada pilihan `PROPOSED` milik gangguan lain yang `expiresAt`-nya belum lewat. Satu gangguan dihitung sekali per keberangkatan, walaupun muncul di beberapa pilihan. Hitungan ini juga dipakai pencarian dan pembayaran, supaya kursi yang ditahan tidak terjual.
8. **Saat perbaikan disetujui**, semua langkah berjalan dalam satu transaksi database:
   - `REPLACE`: pesanan lama menjadi `REPLACED`, pesanan baru dibuat, lalu `dependsOnItemId` pesanan lain diarahkan ke pesanan baru.
   - `UPDATE`: jadwal pesanan yang sama diperbarui, dan harganya menjadi `newPrice` + `fee`.
   - Transportasi yang terlambat dan tidak diganti kembali `ACTIVE` dengan `startAt` dan `endAt` ditambah `delayMinutes`.
   - Stok dan saldo disesuaikan, pesanan `AFFECTED` kembali `ACTIVE`, gangguan menjadi `RESOLVED`, dan rencana kembali `ACTIVE`.
9. **Saat dana dikembalikan**, pesanan sumber gangguan menjadi `CANCELED`, pesanan lain kembali `ACTIVE`, gangguan menjadi `RESOLVED`, dan rencana kembali `ACTIVE`.
10. **Keberangkatan yang terganggu tidak ditawarkan lagi** sebagai pengganti untuk rencana itu.
11. **Stok dikurangi dengan update bersyarat** (`... where seatsLeft >= n`), supaya dua pengguna tidak membeli kursi terakhir yang sama.
12. **Bundle** adalah kombinasi termurah yang jadwalnya cocok (aturan 15), tidak lebih dari budget, dan sesuai `modes` serta `hotelArea` (atau preferensi per segmen pada multi-kota v2). Pada usulan v2, tiket wisata bersifat opsional (`includeAttraction`). Kalau totalnya sama, pilih tanggal wisata yang paling awal.
13. **Rekomendasi perbaikan** (`isRecommended`) adalah pilihan yang paling sedikit mengubah jadwal tanpa biaya tambah. Kalau seimbang, atau semuanya menambah biaya, pilih yang termurah.
14. **Terlambat tanpa pesanan terdampak** menghasilkan satu pilihan `KEEP` tanpa perubahan, `priceDiff` 0.
15. **Jadwal cocok** kalau semua batas ini terpenuhi. Berlaku untuk bundle, pesanan manual, dan perbaikan (serta diperiksa berurutan antar segmen `legSequence` pada multi-kota v2), dan hanya diperiksa antar pesanan yang ada di rencana. Nilai yang tepat di batas dianggap cocok.
    - **Transportasi tiba ke hotel:** tiba paling lambat pukul 23.59 WIB di tanggal check-in. Tiba sebelum `checkInTime` boleh.
    - **Transportasi tiba ke wisata:** kunjungan mulai minimal 60 menit setelah tiba.
    - **Jam wisata:** kunjungan berlangsung 2 jam, mulai pukul 09.00 atau `openTime` kalau bukanya lebih siang. Selesai paling lambat `closeTime`, dan tidak di hari `closedDays`.
    - **Wisata ke transportasi berikutnya:** berangkat minimal 60 menit setelah kunjungan selesai.
    - **Hotel ke transportasi berikutnya:** berangkat di tanggal check-out. `checkOutTime` adalah batas akhir, jadi berangkat lebih pagi boleh.
    - **Antar transportasi berurutan:** segmen berikutnya berangkat minimal 60 menit setelah segmen sebelumnya tiba.

## Contoh: rencana keluarga Rina

Semua angka adalah contoh. Total awal Rp4.700.000 dari budget Rp6.000.000.

| Item | `type` | `dependsOnItemId` | Jadwal | `price` | Setelah kereta pergi dibatalkan |
| --- | --- | --- | --- | --- | --- |
| `i1` Kereta pergi | `TRANSPORT` | – | Jumat 5 Feb, 08.00–15.00 | 1.400.000 | `DISRUPTED` |
| `i2` Hotel 2 malam | `HOTEL` | `i1` | Jumat 14.00 – Minggu 12.00 | 1.500.000 | `AFFECTED` |
| `i3` Tiket wisata | `ATTRACTION` | `i1` | Sabtu 6 Feb, 09.00 | 400.000 | `AFFECTED` |
| `i4` Kereta pulang | `TRANSPORT` | `i1` | Minggu 7 Feb, 16.00 | 1.400.000 | `ACTIVE` |

Tiga pilihan perbaikannya:

| `label` | Perubahan | Hitungan | `priceDiff` |
| --- | --- | --- | --- |
| `CHEAPEST` (rekomendasi) | `i1` diganti bus | 1.200.000 − 1.400.000 | −200.000 |
| `FASTEST` | `i1` diganti pesawat | 3.200.000 − 1.400.000 | +1.800.000 |
| `COMFORTABLE` | `i1` diganti kereta Sabtu, `i2` mulai Sabtu, `i3` pindah ke Minggu | 0 + 250.000 (`changeFee`) + 0 | +250.000 |

## Jumlah data awal

Cukup untuk 6 kota: Jakarta, Bandung, Yogyakarta, Semarang, Surabaya, Malang. Tanggalnya 1 Januari sampai 31 Maret 2027 (90 hari).

| Data | Jumlah v1 (aktif) | Usulan v2 (multi-kota) |
| --- | --- | --- |
| Stasiun, bandara, terminal | 16 | 16 |
| Keberangkatan | 3.600 (10 arah dari/ke Jakarta × 4/hari × 90 hari) | ±7.200–10.800 (20–30 arah antar kota Pulau Jawa × 4/hari × 90 hari, termasuk `Yogyakarta ↔ Surabaya`, `Yogyakarta ↔ Semarang`, `Bandung ↔ Yogyakarta`, `Semarang ↔ Surabaya`, `Surabaya ↔ Malang`, dll., masing-masing punya jadwal pagi 08.00) |
| Hotel dan tipe kamar | 24 hotel, 48 tipe kamar | 24 hotel, 48 tipe kamar |
| Ketersediaan kamar | 4.320 (48 × 90) | 4.320 (48 × 90) |
| Tempat wisata | 24 | 24 |
| Akun demo | 4, masing-masing dengan saldo, PIN, dan satu rencana contoh | 4 |

Harga, operator, dan hotel adalah fiktif. Nama stasiun, bandara, dan tempat wisata boleh dari data terbuka dengan mencantumkan sumber.

**Wajib ada untuk demo** (Jakarta–Yogyakarta, semuanya dengan kursi minimal 4):

- Kereta Jumat 5 Februari 08.00–15.00 dan kereta pulang Minggu 7 Februari sore.
- Pengganti di hari yang sama: bus 11.00 tiba 20.00 dan pesawat tiba 13.45.
- Kereta Sabtu 6 Februari pagi, kelas yang sama.
- Hotel dekat Malioboro untuk Jumat–Minggu, dan tempat wisata yang buka Sabtu dan Minggu.

## Dasar rancangan

| Yang dipelajari | Yang dipakai di sini |
| --- | --- |
| [Duffel](https://duffel.com/docs/api/airline-initiated-changes) mencatat perubahan dari maskapai sebagai data tersendiri, berisi jadwal sebelum dan sesudahnya | `disruptions` terpisah dari pesanan, dan `repair_changes` membandingkan yang lama dengan yang baru |
| Duffel juga memisahkan [tawaran perubahan](https://duffel.com/docs/api/order-change-offers) dari [konfirmasinya](https://duffel.com/docs/api/order-changes) | `repair_options` baru mengubah pesanan setelah disetujui |
| [GTFS Realtime](https://developers.google.com/transit/gtfs-realtime/examples/trip-updates-full) membedakan perjalanan batal dan terlambat | `type`: `CANCELED` dan `DELAYED` |
| [Rancangan data hotel](https://dev.to/sumedhbala/hotel-booking-schema-design-comparison-g3h) yang umum memakai satu baris per tipe kamar per tanggal | `room_nights` |
