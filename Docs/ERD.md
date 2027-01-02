# ERD TRAVELWAEEE

Susunan data untuk satu alur: susun 1 bundle, bayar, simpan sebagai rencana, jaga, lalu perbaiki saat ada gangguan. Endpoint yang memakai data ini ada di [API.md](./API.md).

> **2 Januari 2027:** migrasi `20270102120000_nationwide_catalog` menambah kolom katalog untuk 18 kota se-Indonesia. Migrasi `20270102200000_place_coordinates` menambah `latitude`/`longitude` (opsional) di `hotels` dan `attractions`, mengisi koordinat seluruh 47 stasiun/bandara/terminal, 78 hotel, dan 80 wisata, serta menambahkan kota ke-19 **Kupang (`KOE`)** dan 3 maskapai domestik (Pelita Air `IP`, TransNusa `8B`, NAM Air `IN`). Perjalanan beberapa kota tidak butuh tabel baru: usulan `plan_stops` dan `legSequence` tidak dipakai, karena urutan kota sudah terbaca dari rantai `dependsOnItemId`.

Database: Postgres di Neon, diakses dengan Prisma 7. Login: Better Auth.

Ada 17 tabel aplikasi dalam 3 kelompok, ditambah 4 tabel yang dikelola Better Auth (`user`, `session`, `account`, `verification`):

| Kelompok | Tabel | Siapa yang mengisi |
| --- | --- | --- |
| Katalog | `cities`, `stations`, `transports`, `hotels`, `rooms`, `room_nights`, `attractions` | Data sintetis dari seed. Tidak ada halaman CRUD |
| Rencana | `profiles`, `plans`, `plan_passengers`, `plan_items`, `payments`, `plan_events`, `chats` | Pengguna dan agen lewat API |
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
        string code
        string province
        string island
        int utcOffset
        float latitude
        float longitude
    }
    stations {
        string id PK
        string cityId FK
        string name
        enum type
        string code
        float latitude
        float longitude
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
        string_array via
        string_array facilities
    }
    hotels {
        string id PK
        string cityId FK
        string name
        string type
        string area
        int stars
        float rating
        string description
        string_array facilities
        string checkInTime
        string checkOutTime
        int changeFee
        float latitude
        float longitude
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
        float latitude
        float longitude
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

Uang selalu rupiah bulat. Waktu disimpan UTC dan ditampilkan dalam jam lokal kotanya, menurut `cities.utcOffset`: 7 untuk WIB, 8 untuk WITA, 9 untuk WIT. Semua tanggal dan jam di aturan data di bawah juga jam lokal kota yang bersangkutan.

| Tabel | Isi satu baris | Yang perlu diperhatikan |
| --- | --- | --- |
| `cities` | Satu kota | ID mudah dibaca, misalnya `yogyakarta`. `island` mengelompokkan pilihan kota, `code` dan koordinat dipakai peta dan tiket |
| `stations` | Satu stasiun, bandara, atau terminal | `type`: `TRAIN`, `PLANE`, `BUS`. `code` berisi kode IATA atau kode stasiun KAI. Seluruh baris memiliki `latitude` dan `longitude` |
| `transports` | Satu keberangkatan pada satu tanggal, dengan satu kelas | `mode`: `TRAIN`, `BUS`, `PLANE`. `price` per orang. Hanya perjalanan langsung. Kereta dan bus yang berhenti di beberapa kota dijual per ruas, satu baris untuk tiap pasangan kota; `via` berisi kota yang dilalui di antaranya |
| `hotels` | Satu hotel | `type`: `Hotel` atau `Resor`. `rating` adalah nilai tamu 0–5 (angka contoh). `changeFee` adalah biaya sekali ubah tanggal menginap. `latitude`/`longitude` menyimpan koordinat hotel |
| `rooms` | Satu tipe kamar | `capacity` dipakai untuk menghitung jumlah kamar |
| `room_nights` | Satu tipe kamar pada satu malam | Menginap 2 malam berarti memakai 2 baris. Kamar tersedia kalau semua malamnya tersedia |
| `attractions` | Satu tempat wisata | `price` per orang. `closedDays` berisi hari tutup, 0 = Minggu. `latitude`/`longitude` menyimpan koordinat tempat wisata |

## Rencana

### `plans`

Satu baris adalah satu rencana, dari bundle agen maupun pesanan manual.

- `originCityId` adalah kota keberangkatan awal. `destinationCityId` adalah kota tujuan, atau kota menginap terakhir pada perjalanan beberapa kota.
- `status`: `DRAFT` (belum dibayar), `ACTIVE` (sudah dibayar dan dijaga), `DISRUPTED` (ada gangguan yang belum selesai).
- `childAges` berisi usia anak, misalnya `[8, 5]`. Kosong untuk perjalanan solo/dewasa saja.
- `summary` adalah alasan singkat dari agen. Kosong untuk pesanan manual.
- Total harga tidak disimpan. Nilainya selalu dihitung dari `plan_items` yang tidak berstatus `REPLACED` atau `CANCELED`.

### `plan_items`

Satu baris adalah satu pesanan di dalam rencana. Tabel ini menjadi dasar penjagaan.

- `type`: `TRANSPORT`, `HOTEL`, `ATTRACTION`. Hanya satu dari `transportId`, `roomId`, `attractionId` yang diisi, sesuai `type`.
- `dependsOnItemId` menunjuk pesanan yang harus berjalan dulu. Hotel dan wisata bergantung pada transportasi yang mengantar ke kotanya, dan tiap transportasi bergantung pada transportasi sebelumnya. Pada 1 kota, semuanya menunjuk ke transportasi pergi.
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
2. **Pesanan terdampak saat transportasi dibatalkan.** Pesanan yang bergantung padanya (`dependsOnItemId`, termasuk ruas berikutnya secara berantai) ditandai `AFFECTED` kalau `startAt`-nya lebih awal dari jam tiba yang lama + 24 jam.
3. **Pesanan terdampak saat transportasi terlambat.** Jam tiba baru = `endAt` + `delayMinutes`.
   - Hotel di kota tujuan ruas itu terdampak kalau jam tiba baru lewat pukul 18.00 di hari check-in.
   - Wisata dan transportasi ruas berikutnya terdampak kalau jam tiba baru + 60 menit melewati `startAt`-nya.
4. **Gangguan pada transportasi ruas terakhir (pulang)** tidak menandai pesanan lain, karena tidak ada yang bergantung padanya.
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
12. **Bundle** adalah kombinasi termurah yang jadwalnya cocok (aturan 15), tidak lebih dari budget, dan sesuai `modes` serta `hotelArea`, atau `mode`, `timeWindow`, dan `hotelArea` tiap ruas pada perjalanan beberapa kota. Tiap kota menginap mendapat satu hotel dan satu tiket wisata, kecuali `includeAttraction` bernilai `false`. Kalau totalnya sama, pilih tanggal wisata yang paling awal.
13. **Rekomendasi perbaikan** (`isRecommended`) adalah pilihan yang paling sedikit mengubah jadwal tanpa biaya tambah. Kalau seimbang, atau semuanya menambah biaya, pilih yang termurah.
14. **Terlambat tanpa pesanan terdampak** menghasilkan satu pilihan `KEEP` tanpa perubahan, `priceDiff` 0.
15. **Jadwal cocok** kalau semua batas ini terpenuhi. Berlaku untuk bundle, pesanan manual, dan perbaikan (pada perjalanan beberapa kota, diperiksa di setiap kota singgah), dan hanya diperiksa antar pesanan yang ada di rencana. Nilai yang tepat di batas dianggap cocok.
    - **Transportasi tiba ke hotel:** tiba paling lambat pukul 23.59 di tanggal check-in. Tiba sebelum `checkInTime` boleh.
    - **Transportasi tiba ke wisata:** kunjungan mulai minimal 60 menit setelah tiba.
    - **Jam wisata:** kunjungan berlangsung 2 jam, mulai pukul 09.00 atau `openTime` kalau bukanya lebih siang. Selesai paling lambat `closeTime`, dan tidak di hari `closedDays`.
    - **Wisata ke transportasi berikutnya:** berangkat minimal 60 menit setelah kunjungan selesai.
    - **Hotel ke transportasi berikutnya:** berangkat di tanggal check-out. `checkOutTime` adalah batas akhir, jadi berangkat lebih pagi boleh.
    - **Antar transportasi berurutan:** ruas berikutnya berangkat minimal 60 menit setelah ruas sebelumnya tiba.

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

19 kota besar di 6 kelompok pulau. Tanggal bawaannya 1 Januari sampai 31 Maret 2027 (90 hari), dibangun dari template jadwal 7 hari (`TEMPLATE_DAYS = 7`) yang diduplikat otomatis — dapat pula dibangkitkan untuk 31 hari s.d. 31 Januari (`generateCatalog(JANUARY_DAYS)`).

| Pulau | Kota |
| --- | --- |
| Jawa | Jakarta, Bandung, Semarang, Yogyakarta, Surabaya, Malang |
| Sumatra | Banda Aceh, Medan, Padang, Palembang, Bandar Lampung |
| Bali & Nusa Tenggara | Denpasar, Lombok, Labuan Bajo, Kupang |
| Kalimantan | Pontianak, Balikpapan |
| Sulawesi | Makassar |
| Papua | Jayapura |

| Data | Jumlah |
| --- | --- |
| Stasiun, bandara, terminal | 47, seluruhnya memiliki koordinat (termasuk 19 bandara) |
| Keberangkatan | 39.150 (435 per hari × 90 hari; 13.485 untuk 31 hari s.d. 31 Januari) |
| Hotel dan tipe kamar | 78 hotel (seluruhnya berkoordinat), 197 tipe kamar |
| Ketersediaan kamar | 17.730 (197 × 90; 6.107 untuk 31 hari s.d. 31 Januari) |
| Tempat wisata | 80 (seluruhnya berkoordinat) |
| Akun demo | 4, masing-masing dengan saldo, PIN, dan satu rencana contoh |

Ukurannya sekitar 25 MB di Postgres.

**Moda yang tersedia**

- **Kereta** antarkota hanya ada di Jawa dan Sumatra. Di katalog: 14 kereta di Jawa, termasuk Whoosh, dan Rajabasa (Palembang–Bandar Lampung). Sumatra Utara dan Sumatra Barat juga punya kereta, tetapi kota tujuannya belum ada di katalog. Di Sulawesi baru ada jalur Mandai–Palanro yang belum mencapai Makassar maupun Parepare. Kalimantan, Bali, Nusa Tenggara, Maluku, dan Papua belum punya kereta penumpang.
- **Bus dan travel** menghubungkan kota-kota di Jawa, Jawa–Bali–Lombok dan Jawa–Sumatra lewat penyeberangan, serta antarkota di Sumatra.
- **Pesawat** ada di semua kota. Labuan Bajo, Kupang, Pontianak, Balikpapan, Makassar, dan Jayapura hanya bisa dicapai dengan pesawat. Maskapai mencakup Garuda Indonesia, Batik Air, Citilink, Lion Air, Super Air Jet, Indonesia AirAsia, Sriwijaya Air, Wings Air, Pelita Air (`IP`), TransNusa (`8B`), dan NAM Air (`IN`).

**Mana yang asli dan mana yang contoh**

| Asli | Contoh buatan tim |
| --- | --- |
| Nama kota, bandara, stasiun, terminal, tempat wisata | Harga semua pesanan, sisa kursi dan kamar |
| Nama maskapai dan rute yang dilayani | Nomor penerbangan dan jam terbang (lamanya dihitung dari jarak) |
| Nama kereta, rute, kota yang dilalui, dan rata-rata lama perjalanan | Nomor kereta dan jam berangkat |
| Nama perusahaan bus dan rutenya | Jam berangkat dan lama perjalanan (perkiraan) |
| Nama dan lokasi 49 hotel | Rating, tipe kamar, fasilitas. Kelas bintang adalah perkiraan. 24 hotel lain fiktif |

Rute demo Jakarta–Yogyakarta beserta Kereta Nusa, Bus Sinar Lintas, Angkasa Satu, dan Griya Malioboro tetap fiktif dan tidak boleh berubah, karena dipakai skenario lomba dan kunci jawaban evaluasi. Datanya ada di `packages/db/data/demo-routes.ts`.

**Menambah katalog ke database yang sudah berisi:** `npm run db:migrate` lalu `npm run db:seed`. Seed hanya menambah baris yang belum ada dan mengisi kolom baru; stok, saldo, dan rencana pengguna tidak berubah.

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

## Sumber data

Diakses 2 Januari 2027. Tidak ada data dari Traveloka atau aplikasi travel lain.

| Data | Sumber |
| --- | --- |
| Nama, kode, dan koordinat bandara | Wikipedia: [daftar bandara di Indonesia](https://en.wikipedia.org/wiki/List_of_airports_in_Indonesia), [kode ICAO W](https://en.wikipedia.org/wiki/List_of_airports_by_ICAO_code:_W), dan artikel tiap bandara |
| Rute maskapai | Wikipedia, bagian "Airlines and destinations": [Soekarno-Hatta](https://en.wikipedia.org/wiki/Soekarno%E2%80%93Hatta_International_Airport), [Juanda](https://en.wikipedia.org/wiki/Juanda_International_Airport), [Ngurah Rai](https://en.wikipedia.org/wiki/Ngurah_Rai_International_Airport), [Hasanuddin](https://en.wikipedia.org/wiki/Sultan_Hasanuddin_International_Airport), [Kualanamu](https://en.wikipedia.org/wiki/Kualanamu_International_Airport), [Sepinggan](https://en.wikipedia.org/wiki/Sultan_Aji_Muhammad_Sulaiman_Sepinggan_Airport), [Yogyakarta](https://en.wikipedia.org/wiki/Yogyakarta_International_Airport), [Komodo](https://en.wikipedia.org/wiki/Komodo_International_Airport), [El Tari](https://en.wikipedia.org/wiki/El_Tari_Airport); situs resmi Pelita Air (`IP`), TransNusa (`8B`), dan NAM Air (`IN`) |
| Kereta | Wikipedia bahasa Indonesia, misalnya [Anggrek](https://id.wikipedia.org/wiki/Kereta_api_Anggrek), [Argo Wilis](https://id.wikipedia.org/wiki/Kereta_api_Argo_Wilis), [Rajabasa](https://id.wikipedia.org/wiki/Kereta_api_Rajabasa), [Whoosh](https://id.wikipedia.org/wiki/Kereta_cepat_Whoosh), dan [jalur Makassar–Parepare](https://id.wikipedia.org/wiki/Jalur_kereta_api_Makassar%E2%80%93Parepare) |
| Bus | Wikipedia ([ALS](https://en.wikipedia.org/wiki/Antar_Lintas_Sumatera)), [Jelajah Sumbar](https://www.jelajahsumbar.com/npm-padang-medan/) (NPM), [Mobil Komersial](https://mobilkomersial.com/2026/12/14/po-sugeng-rahayu-buka-rute-perdana-surabaya-bandung-dengan-layanan-golden-class/) (Sugeng Rahayu), [Jawa Pos](https://www.jawapos.com/travelling/2601160333/5-pilihan-bus-yang-melayani-rute-surabaya-bali-nyaman-dan-ramah-kantong-untuk-liburan) (Gunung Harta) |
| Hotel | [Wikivoyage](https://en.wikivoyage.org/wiki/Indonesia) halaman tiap kota (CC BY-SA), [Accor](https://all.accor.com/a/en/destination/country/hotels-indonesia-pid.html), [Horison](https://myhorison.com), [Santika](https://www.mysantika.com) |
| Tempat wisata | Wikivoyage dan Wikipedia; deskripsi ditulis sendiri |
