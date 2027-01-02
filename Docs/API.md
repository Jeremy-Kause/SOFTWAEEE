# Kontrak API TRAVELWAEEE

Kesepakatan antara frontend, backend, dan AI: 21 endpoint beserta request dan responsnya. Susunan datanya ada di [ERD.md](./ERD.md), cara membangunnya di [ARCHITECTURE.md](../ARCHITECTURE.md).

Versi yang dibaca mesin ada di [openapi.yml](./openapi.yml), dibuat dari skema Zod di `packages/contracts`. Kalau kontrak berubah, ubah berkas ini dan skemanya, lalu jalankan `npm run openapi`. Test gagal kalau ketiganya tidak cocok.

**Status:** 20 endpoint di bawah disetujui tim, 24 Desember 2026. Pada 2 Januari 2027 kontraknya diperluas untuk katalog se-Indonesia dan perjalanan beberapa kota; daftar perubahannya ada di [bagian akhir](#perubahan-2-januari-2027) dan masih perlu disetujui tiap peran.

| Peran | Nama | Setuju |
| --- | --- | --- |
| Frontend | Arya | [x] |
| Backend 1 | Delvin | [x] |
| Backend 2 | Felix | [x] |
| AI | Jeremy | [x] |

## Aturan umum

Semua respons punya bentuk yang sama:

```json
{ "status": "success", "message": "Rencana ditemukan", "data": {} }
```

```json
{ "status": "error", "message": "Kursi sudah habis", "data": { "code": "NOT_AVAILABLE" } }
```

- **Login** memakai Better Auth lewat `/api/auth/*` dengan akun demo dari seed; pendaftaran ditutup. Server membaca pengguna dari cookie sesi, jadi `userId` tidak pernah dikirim.
- Endpoint yang butuh login menjawab `401 UNAUTHORIZED` tanpa sesi. Rencana atau percakapan milik akun lain dijawab `404 NOT_FOUND`.
- **Uang** berupa rupiah bulat: `1400000`.
- **Tanggal** `2027-02-05`. **Waktu** `2027-02-05T08:00:00+07:00`, dalam jam lokal kotanya: `+07:00` WIB, `+08:00` WITA, `+09:00` WIT. Berangkat memakai zona kota asal, tiba memakai zona kota tujuan.
- **Contoh ID** di dokumen ini disingkat (`p1`, `i1`). ID aslinya UUID, kecuali data katalog.
- Contoh respons di bawah hanya menulis isi `data`.

| HTTP | `code` | Kapan |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Isi request salah |
| 401 | `UNAUTHORIZED` | Belum login |
| 401 | `PIN_WRONG` | PIN salah |
| 404 | `NOT_FOUND` | Data tidak ada, atau milik pengguna lain |
| 409 | `NOT_AVAILABLE` | Kursi atau kamar habis |
| 409 | `PRICE_CHANGED` | Total berubah sejak dilihat pengguna |
| 409 | `INSUFFICIENT_BALANCE` | Saldo kurang |
| 409 | `INVALID_STATUS` | Aksi tidak cocok dengan status sekarang, misalnya rencana sudah dibayar |
| 410 | `OPTION_EXPIRED` | Pilihan perbaikan lewat 15 menit |
| 422 | `BUDGET_NOT_MET` | Tidak ada bundle yang masuk budget |
| 422 | `NO_OPTION` | Tidak ada pengganti yang layak |
| 423 | `PIN_LOCKED` | Salah PIN 3 kali, terkunci 15 menit |
| 500 | `INTERNAL_ERROR` | Kesalahan server |

## Daftar endpoint

Kolom **Tool agen** berarti agen memakai fungsi yang sama dengan endpoint itu.

| # | Endpoint | Kegunaan | Login | Tool agen |
| --- | --- | --- | --- | --- |
| 1 | `GET /api/health` | Cek aplikasi berjalan | Tidak | – |
| 2 | `GET /api/me` | Nama dan saldo | Ya | – |
| 3 | `GET /api/cities` | Daftar kota | Ya | `list_cities` |
| 4 | `GET /api/transports` | Cari kereta, bus, pesawat | Ya | `search_transports` |
| 5 | `GET /api/hotels` | Cari kamar hotel | Ya | `search_hotels` |
| 6 | `GET /api/attractions` | Cari tempat wisata | Ya | `search_attractions` |
| 7 | `POST /api/plans/bundle` | Susun 1 bundle dari kebutuhan | Ya | `create_bundle` |
| 8 | `POST /api/plans` | Buat rencana dari pilihan sendiri | Ya | – |
| 9 | `GET /api/plans` | Daftar rencana | Ya | – |
| 10 | `GET /api/plans/:planId` | Isi rencana, gangguan, dan pilihan perbaikan | Ya | `get_plan` |
| 11 | `PUT /api/plans/:planId` | Ubah isi rencana yang belum dibayar | Ya | `update_plan` |
| 12 | `POST /api/plans/:planId/pay` | Setujui dan bayar bundle | Ya | **Bukan tool** |
| 13 | `POST /api/plans/:planId/repairs` | Susun pilihan perbaikan | Ya | `create_repairs` |
| 14 | `POST /api/repairs/:optionId/approve` | Setujui satu perbaikan | Ya | **Bukan tool** |
| 15 | `POST /api/plans/:planId/repairs/reject` | Tolak semua pilihan | Ya | **Bukan tool** |
| 16 | `POST /api/plans/:planId/refund` | Kembalikan dana pesanan yang terganggu | Ya | **Bukan tool** |
| 17 | `POST /api/chat` | Kirim pesan ke agen | Ya | – |
| 18 | `GET /api/chats/:chatId` | Riwayat percakapan | Ya | – |
| 19 | `POST /api/demo/disrupt` | Simulasikan gangguan | Ya | – |
| 20 | `POST /api/demo/reset` | Ulangi demo dari awal | Ya | – |
| 21 | `DELETE /api/plans/:planId` | Hapus draf atau perjalanan yang sudah selesai | Ya | **Bukan tool** |

Endpoint 12, 14, 15, 16, dan 21 hanya bisa dipanggil dari tombol di layar. Karena itu agen tidak bisa menyetujui, membayar, atau menghapus rencana sendiri.

## Umum dan pencarian

### 1. `GET /api/health`

```json
{ "database": "ok" }
```

### 2. `GET /api/me`

```json
{ "fullName": "Rina Wulandari", "balance": 10000000 }
```

### 3. `GET /api/cities`

```json
[
  {
    "id": "denpasar",
    "name": "Denpasar",
    "code": "DPS",
    "province": "Bali",
    "island": "Bali & Nusa Tenggara",
    "utcOffset": 8,
    "latitude": -8.6705,
    "longitude": 115.2126
  }
]
```

`island` untuk mengelompokkan pilihan kota, `code` dan koordinat untuk peta dan tiket. Tool `list_cities` hanya mengirim `id`, `name`, dan `province` ke agen.

### 4. `GET /api/transports`

Query: `from`, `to`, `date`, `people` (wajib), `mode` (opsional: `TRAIN`, `BUS`, `PLANE`), dan `timeWindow` (opsional: `MORNING` 05.00–11.59, `AFTERNOON` 12.00–17.59, `EVENING` 18.00–23.59).

`people` adalah jumlah orang berusia 3 tahun ke atas. Hasilnya hanya yang kursinya cukup, diurutkan dari termurah.

```json
[
  {
    "id": "trn-kn72-20270205",
    "mode": "TRAIN",
    "operator": "Kereta Nusa",
    "code": "KN 72",
    "class": "Ekonomi",
    "from": "Stasiun Pasar Senen",
    "to": "Stasiun Lempuyangan",
    "via": ["Cirebon", "Purwokerto"],
    "facilities": ["AC", "Stopkontak", "Kereta makan"],
    "departAt": "2027-02-05T08:00:00+07:00",
    "arriveAt": "2027-02-05T15:00:00+07:00",
    "price": 350000,
    "totalPrice": 1400000,
    "seatsLeft": 24
  }
]
```

### 5. `GET /api/hotels`

Query: `city`, `checkIn`, `checkOut`, `people` (semua wajib). Hasilnya satu baris per tipe kamar.

```json
[
  {
    "roomId": "room-griya-family",
    "hotel": "Griya Malioboro",
    "type": "Hotel",
    "room": "Family Room",
    "area": "Malioboro",
    "stars": 3,
    "rating": 4.4,
    "description": "Griya Malioboro di kawasan Malioboro, cocok untuk menginap bersama keluarga.",
    "facilities": ["Wi-Fi", "Sarapan"],
    "checkInTime": "14:00",
    "checkOutTime": "12:00",
    "roomsNeeded": 1,
    "roomsLeft": 3,
    "totalPrice": 1500000
  }
]
```

`rating` adalah nilai tamu 0–5 dan hanya angka contoh. `description` tidak dikirim ke agen.

### 6. `GET /api/attractions`

Query: `city`, `date`, `people` (semua wajib). Hasilnya hanya tempat yang buka di tanggal itu. Jam buka dan tutup adalah jam lokal kotanya.

```json
[
  {
    "id": "atr-taman-sari",
    "name": "Taman Sari",
    "description": "Bekas taman istana dengan kolam dan lorong bawah tanah.",
    "openTime": "09:00",
    "closeTime": "15:00",
    "price": 100000,
    "totalPrice": 400000
  }
]
```

## Rencana

### Bentuk `Plan`

Endpoint 7, 8, 10, 11, 12, 13, 14, 15, 16, dan 19 mengembalikan bentuk yang sama, sehingga frontend cukup membuat satu tampilan rencana.

```json
{
  "id": "p1",
  "title": "Jakarta–Yogyakarta, 5–7 Februari",
  "status": "ACTIVE",
  "from": "Jakarta",
  "to": "Yogyakarta",
  "startDate": "2027-02-05",
  "endDate": "2027-02-07",
  "adults": 2,
  "childAges": [8, 5],
  "budget": 6000000,
  "total": 4700000,
  "summary": "Kereta pagi dipilih supaya anak tidak tiba terlalu malam.",
  "items": [
    {
      "id": "i1",
      "type": "TRANSPORT",
      "refId": "trn-kn72-20270205",
      "title": "KN 72 Jakarta–Yogyakarta",
      "mode": "TRAIN",
      "fromCity": "Jakarta",
      "city": "Yogyakarta",
      "startAt": "2027-02-05T08:00:00+07:00",
      "endAt": "2027-02-05T15:00:00+07:00",
      "quantity": 4,
      "price": 1400000,
      "status": "ACTIVE",
      "statusReason": null,
      "dependsOnItemId": null,
      "bookingCode": "TWX7K2"
    },
    {
      "id": "i2",
      "type": "HOTEL",
      "refId": "room-griya-family",
      "title": "Griya Malioboro, Family Room",
      "mode": null,
      "fromCity": null,
      "city": "Yogyakarta",
      "startAt": "2027-02-05T14:00:00+07:00",
      "endAt": "2027-02-07T12:00:00+07:00",
      "quantity": 1,
      "price": 1500000,
      "status": "ACTIVE",
      "statusReason": null,
      "dependsOnItemId": "i1",
      "bookingCode": "TWH3M9"
    },
    {
      "id": "i3",
      "type": "ATTRACTION",
      "refId": "atr-taman-sari",
      "title": "Taman Sari",
      "mode": null,
      "fromCity": null,
      "city": "Yogyakarta",
      "startAt": "2027-02-06T09:00:00+07:00",
      "endAt": "2027-02-06T11:00:00+07:00",
      "quantity": 4,
      "price": 400000,
      "status": "ACTIVE",
      "statusReason": null,
      "dependsOnItemId": "i1",
      "bookingCode": "TWA8P4"
    },
    {
      "id": "i4",
      "type": "TRANSPORT",
      "refId": "trn-kn73-20270207",
      "title": "KN 73 Yogyakarta–Jakarta",
      "mode": "TRAIN",
      "fromCity": "Yogyakarta",
      "city": "Jakarta",
      "startAt": "2027-02-07T16:00:00+07:00",
      "endAt": "2027-02-07T23:00:00+07:00",
      "quantity": 4,
      "price": 1400000,
      "status": "ACTIVE",
      "statusReason": null,
      "dependsOnItemId": "i1",
      "bookingCode": "TWR5D1"
    }
  ],
  "passengers": [
    { "fullName": "Rina Wulandari", "age": 34 },
    { "fullName": "Budi Santoso", "age": 36 },
    { "fullName": "Dimas Santoso", "age": 8 },
    { "fullName": "Sari Santoso", "age": 5 }
  ],
  "disruption": null,
  "repairOptions": [],
  "history": [
    { "actor": "USER", "message": "Bundle disetujui dan dibayar", "createdAt": "2027-01-10T10:09:00+07:00" }
  ]
}
```

- `refId` adalah ID dari hasil pencarian (keberangkatan, tipe kamar, atau tempat wisata).
- `mode`, `fromCity`, dan `city` menjelaskan letak pesanan di rute. Untuk transportasi, `city` adalah kota tujuannya; untuk hotel dan wisata, `city` adalah kota tempatnya, sedangkan `mode` dan `fromCity` bernilai `null`.
- `items` berurutan seperti dijalani. Urutan kota satu perjalanan terbaca dari `fromCity` dan `city` pada pesanan transportasi, jadi perjalanan beberapa kota tidak butuh kolom tersendiri. `to` adalah kota menginap terakhir.
- `bookingCode` bernilai `null` dan `passengers` kosong sampai rencana dibayar.
- `items` memuat pesanan lama yang berstatus `REPLACED` atau `CANCELED` sebagai riwayat. `total` tidak menghitungnya.

### 7. `POST /api/plans/bundle`

`budget` adalah total untuk semua orang. Kolom lain semuanya wajib, kecuali `modes`, `hotelArea`, `includeAttraction`, dan `notes`. `includeAttraction: false` menyusun bundle tanpa tiket wisata. `hotelArea` membatasi hotel ke area itu (kolom `area` di hotel); `notes` hanya dibaca agen. Bundle yang dipilih adalah yang termurah dengan jadwal cocok (ERD.md, aturan 12).

```json
{
  "from": "jakarta",
  "to": "yogyakarta",
  "startDate": "2027-02-05",
  "endDate": "2027-02-07",
  "adults": 2,
  "childAges": [8, 5],
  "budget": 6000000,
  "modes": ["TRAIN", "BUS"],
  "hotelArea": "Malioboro",
  "notes": "anak gampang mabuk perjalanan"
}
```

Respons `201`: satu `Plan` berstatus `DRAFT`.

Kalau budget kurang, misalnya hanya Rp3.000.000 (`422`):

```json
{
  "code": "BUDGET_NOT_MET",
  "cheapestTotal": 4300000,
  "suggestions": ["Kurangi 1 malam menginap", "Berangkat hari Kamis"]
}
```

**Beberapa kota.** Ganti `to`, `endDate`, `modes`, dan `hotelArea` dengan `legs`: semua ruas berurutan sejak `from`, termasuk ruas pulang. Contoh ini naik pesawat ke Surabaya, kereta ke Malang untuk 2 malam, bus ke Denpasar untuk 3 malam, lalu pesawat kembali ke Surabaya:

```json
{
  "from": "jakarta",
  "startDate": "2027-02-05",
  "legs": [
    { "to": "surabaya", "nights": 0, "mode": "PLANE" },
    { "to": "malang", "nights": 2, "mode": "TRAIN", "timeWindow": "AFTERNOON" },
    { "to": "denpasar", "nights": 3, "mode": "BUS", "hotelArea": "Ubud" },
    { "to": "surabaya", "nights": 0, "mode": "PLANE" }
  ],
  "adults": 2,
  "childAges": [],
  "budget": 10000000,
  "includeAttraction": true
}
```

- Ada 2 sampai 8 ruas. `mode`, `timeWindow`, dan `hotelArea` opsional per ruas.
- `nights` adalah lama menginap di kota itu. Isi 0 untuk kota transit dan untuk ruas terakhir. Tanggal tiap ruas dihitung dari `startDate` dan `nights`, jadi tidak dikirim.
- Ruas terakhir boleh menuju kota selain kota asal.
- Kalau satu ruas tidak punya transportasi atau kamar yang cocok, jawabannya `400 VALIDATION_ERROR` dengan `message` yang menyebut ruas atau kotanya.

### 8. `POST /api/plans`

Dipakai saat pengguna memilih sendiri lewat halaman Cari dan Pesan.

```json
{
  "from": "jakarta",
  "to": "yogyakarta",
  "startDate": "2027-02-05",
  "endDate": "2027-02-07",
  "adults": 2,
  "childAges": [8, 5],
  "budget": null,
  "items": [
    { "type": "TRANSPORT", "refId": "trn-kn72-20270205" },
    { "type": "HOTEL", "refId": "room-griya-family", "checkIn": "2027-02-05", "checkOut": "2027-02-07" },
    { "type": "ATTRACTION", "refId": "atr-taman-sari", "date": "2027-02-06" }
  ]
}
```

Respons `201`: `Plan` berstatus `DRAFT`. Jumlah kursi, kamar, dan harga dihitung backend. Kalau jadwalnya bentrok (ERD.md, aturan 15), respons `400 VALIDATION_ERROR` dengan `message` yang menjelaskan bagian mana. Kursi atau kamar yang tidak cukup dijawab `409 NOT_AVAILABLE`.

Isi `items` juga ditolak dengan `400 VALIDATION_ERROR` kalau:

- memuat lebih dari satu transportasi untuk ruas yang sama, atau lebih dari satu hotel di kota yang sama (tempat wisata boleh lebih dari satu);
- jam kunjungan dua tempat wisata bertumpuk;
- ada pesanan di luar `startDate` sampai `endDate`, atau di luar kota asal dan tujuan rencana.

### 9. `GET /api/plans`

```json
[
  {
    "id": "p1",
    "title": "Jakarta–Yogyakarta, 5–7 Februari",
    "status": "ACTIVE",
    "startDate": "2027-02-05",
    "endDate": "2027-02-07",
    "total": 4700000,
    "isFinished": false
  }
]
```

`isFinished` bernilai `true` untuk rencana yang sudah dibayar dan tanggal pulangnya sudah lewat menurut `DEMO_NOW`. Draf selalu `false`.

### 10. `GET /api/plans/:planId`

Respons: satu `Plan`.

### 11. `PUT /api/plans/:planId`

Hanya untuk rencana `DRAFT`. Kirim daftar `items` yang lengkap, dan daftar lama akan diganti seluruhnya. Aturan isinya sama dengan endpoint 8. Kota, tanggal, dan jumlah orang tidak berubah; untuk itu buat rencana baru. Rencana beberapa kota harus tetap memuat transportasi untuk setiap ruas.

```json
{
  "items": [
    { "type": "TRANSPORT", "refId": "trn-kn72-20270205" },
    { "type": "HOTEL", "refId": "room-griya-family", "checkIn": "2027-02-05", "checkOut": "2027-02-07" },
    { "type": "TRANSPORT", "refId": "trn-kn79-20270207" }
  ]
}
```

Respons: `Plan` terbaru.

### 12. `POST /api/plans/:planId/pay`

Menyetujui dan membayar sekaligus, hanya untuk rencana `DRAFT` (selain itu `INVALID_STATUS`). `expectedTotal` adalah total yang sedang dilihat pengguna. Kalau berbeda dengan hitungan backend, pembayaran ditolak dengan `PRICE_CHANGED`.

```json
{
  "expectedTotal": 4700000,
  "pin": "123456",
  "passengers": [
    { "fullName": "Rina Wulandari", "age": 34 },
    { "fullName": "Budi Santoso", "age": 36 },
    { "fullName": "Dimas Santoso", "age": 8 },
    { "fullName": "Sari Santoso", "age": 5 }
  ]
}
```

Respons: `Plan` berstatus `ACTIVE`, lengkap dengan `bookingCode`. Mulai saat ini rencananya dijaga.

- `passengers` harus memuat semua orang di rencana: jumlahnya sama dengan `adults` ditambah `childAges`, dan usia yang di bawah 18 tahun sama dengan `childAges`. Kalau tidak, `400 VALIDATION_ERROR` sebelum PIN diperiksa.
- Setelah `PRICE_CHANGED`, rencana sudah memuat harga terbaru. Ambil ulang endpoint 10, lalu minta pengguna menyetujui total yang baru.
- Beberapa error membawa data tambahan di samping `code`:

| `code` | Data tambahan |
| --- | --- |
| `PIN_WRONG` | `attemptsLeft`: sisa percobaan sebelum terkunci, misalnya `2` |
| `PIN_LOCKED` | `lockedUntil`: waktu PIN bisa dicoba lagi. Salah yang ketiga langsung dijawab dengan kode ini |
| `INSUFFICIENT_BALANCE` | `shortage`: kekurangan saldo dalam rupiah |

## Penjaga rencana

Setelah ada gangguan, `Plan` yang sama terisi bagian berikut:

- `status` menjadi `DISRUPTED`.
- `status` dan `statusReason` pada setiap item yang terganggu atau terdampak ikut berubah.
- `disruption` terisi.
- `repairOptions` terisi setelah endpoint 13 dipanggil.

```json
{
  "disruption": {
    "id": "d1",
    "itemId": "i1",
    "type": "CANCELED",
    "delayMinutes": null,
    "reason": "Banjir di jalur Jakarta"
  },
  "repairOptions": [
    {
      "id": "o1",
      "label": "CHEAPEST",
      "isRecommended": true,
      "reason": "Wisata hari Sabtu tetap jalan dan biayanya tidak bertambah.",
      "notes": ["Check-in hotel mundur ke malam"],
      "priceDiff": -200000,
      "newTotal": 4500000,
      "expiresAt": "2027-02-05T06:45:00+07:00",
      "changes": [
        {
          "itemId": "i1",
          "action": "REPLACE",
          "mode": "BUS",
          "before": "KN 72, 08.00–15.00",
          "after": "Bus Sinar Lintas, 11.00–20.00",
          "newPrice": 1200000,
          "fee": 0
        }
      ]
    },
    {
      "id": "o3",
      "label": "COMFORTABLE",
      "isRecommended": false,
      "reason": "Keretanya sekelas dan anak tidak tiba malam.",
      "notes": ["Menginap berkurang 1 malam"],
      "priceDiff": 250000,
      "newTotal": 4950000,
      "expiresAt": "2027-02-05T06:45:00+07:00",
      "changes": [
        {
          "itemId": "i1",
          "action": "REPLACE",
          "mode": "TRAIN",
          "before": "KN 72, Jumat 08.00",
          "after": "KN 72, Sabtu 08.00",
          "newPrice": 1400000,
          "fee": 0
        },
        {
          "itemId": "i2",
          "action": "UPDATE",
          "mode": null,
          "before": "Check-in Jumat",
          "after": "Check-in Sabtu",
          "newPrice": 1500000,
          "fee": 250000
        },
        {
          "itemId": "i3",
          "action": "UPDATE",
          "mode": null,
          "before": "Sabtu 09.00",
          "after": "Minggu 09.00",
          "newPrice": 400000,
          "fee": 0
        }
      ]
    }
  ]
}
```

`priceDiff` minus berarti uang kembali ke saldo.

### 13. `POST /api/plans/:planId/repairs`

Menyusun 1 rekomendasi dan sampai 2 alternatif. Pilihan sebelumnya otomatis tidak berlaku. Semua kolom opsional.

```json
{ "avoidModes": ["BUS"], "departAfter": "2027-02-05T10:00:00+07:00", "transportId": null }
```

`transportId` diisi kalau pengguna memilih penggantinya sendiri dari hasil pencarian. Hasilnya satu pilihan berlabel `MANUAL`.

Kalau transportasi terlambat tetapi tidak ada pesanan yang terdampak, hasilnya satu pilihan berlabel `KEEP` dengan `changes` kosong dan `priceDiff` 0. Menyetujuinya menutup gangguan.

Respons `201`: `Plan` dengan `repairOptions` terisi. Kalau tidak ada yang layak: `422 NO_OPTION`, dan frontend menawarkan pengembalian dana.

### 14. `POST /api/repairs/:optionId/approve`

```json
{ "pin": "123456" }
```

Respons: `Plan` yang sudah diperbarui dan kembali `ACTIVE`. Semua perubahan pada pilihan itu berhasil bersama atau batal bersama.

### 15. `POST /api/plans/:planId/repairs/reject`

Tanpa body. Respons: `Plan` yang tetap `DISRUPTED` dengan `repairOptions` kosong. Pesanan tidak berubah.

### 16. `POST /api/plans/:planId/refund`

Membatalkan pesanan yang terganggu saja dan mengembalikan uangnya 100%. Pesanan lain tetap ada.

```json
{ "pin": "123456" }
```

Respons: `Plan` kembali `ACTIVE`, dengan pesanan itu berstatus `CANCELED`.

## Agen

### 17. `POST /api/chat`

Satu-satunya endpoint yang responsnya berupa streaming (format Vercel AI SDK), bukan `status`/`message`/`data`. Error sebelum streaming dimulai tetap memakai bentuk biasa.

`chatId` dibuat frontend. `planId` diisi kalau percakapan membahas rencana yang sudah ada.

```json
{
  "chatId": "c1",
  "planId": null,
  "message": "Liburan ke Jogja 5–7 Februari berempat, anak 8 dan 5 tahun, budget 6 juta"
}
```

Isi streaming yang ditampilkan frontend:

| Bagian | Tampilan |
| --- | --- |
| `text` | Jawaban agen |
| `tool-<nama>` | Satu baris langkah kerja, misalnya "Mencari kereta…" |
| `data-plan` berisi `{ "planId": "p1" }` | Ambil ulang endpoint 10, lalu tampilkan bundle atau pilihan perbaikan |

- `data-plan` dikirim tepat setelah `create_bundle`, `update_plan`, atau `create_repairs` berhasil.
- Tool yang gagal tetap berstatus selesai (`output-available`), dengan hasil `{ "error": { "code", "message" } }`. Kodenya sama dengan tabel error di atas, dan `BUDGET_NOT_MET` juga membawa `cheapestTotal` dan `suggestions`. Agen menjelaskannya lewat `text`, jadi halaman tidak perlu menampilkan error sendiri.
- Tool berstatus `output-error` berarti model salah mengisi masukan. Agen biasanya langsung mencoba lagi.
- Kalau model gagal di tengah jalan, stream mengirim `error` dengan pesan yang siap ditampilkan.

Contoh rekaman lengkap ada di [chat-stream/bundle.sse](./chat-stream/bundle.sse) dan [chat-stream/budget-not-met.sse](./chat-stream/budget-not-met.sse). Isinya dibuat dari agen dengan model tiruan, dan test gagal kalau bentuknya berubah. Untuk mencobanya di halaman, jawab `POST /api/chat` tiruan dengan isi file itu, header `Content-Type: text/event-stream` dan `x-vercel-ai-ui-message-stream: v1`.

### 18. `GET /api/chats/:chatId`

`messages` memakai format pesan AI SDK, jadi bisa langsung dipakai sebagai pesan awal `useChat`.

```json
{ "id": "c1", "planId": "p1", "messages": [] }
```

## Demo

### 19. `POST /api/demo/disrupt`

`itemId` harus pesanan transportasi pada rencana `ACTIVE`. `delayMinutes` wajib untuk `DELAYED`.

```json
{ "itemId": "i1", "type": "CANCELED", "delayMinutes": null }
```

Respons: `Plan` dengan `disruption` dan pesanan terdampak yang sudah ditandai. Frontend lalu memanggil endpoint 17 dengan `planId` supaya agen mulai bekerja.

### 20. `POST /api/demo/reset`

Tanpa body. Tersedia 3–5 akun demo supaya juri tidak saling menimpa. Menghapus rencana milik akun yang sedang login, mengembalikan stok dan saldo, lalu membuat ulang satu rencana contoh. Akun lain tidak terpengaruh.

```json
{ "planId": "p1" }
```

## Hapus rencana

### 21. `DELETE /api/plans/:planId`

Tanpa body. Hanya untuk rencana `DRAFT` atau yang `isFinished`. Rencana yang sudah dibayar dan belum selesai dijawab `409 INVALID_STATUS`, supaya tiket dan uangnya tidak hilang. Saldo dan stok tidak berubah. Percakapan yang membahasnya tetap ada tanpa `planId`.

```json
{ "planId": "p1" }
```

## Urutan pemakaian

1. **Pesan lewat agen:** 17 → agen memanggil 7 → 10 → 12.
2. **Pesan sendiri:** 4, 5, 6 → 8 → 12.
3. **Ada gangguan:** 19 → 17 → agen memanggil 13 → 10 → 14.
4. **Cari pengganti sendiri:** 4 → 13 dengan `transportId` → 14.
5. **Tidak ada yang cocok:** 15, lalu 16 bila ingin uangnya kembali.

## Perubahan 2 Januari 2027

Ditambahkan untuk katalog 18 kota dan perjalanan beberapa kota. Semua kolom lama tetap ada, kecuali `to` dan `endDate` di endpoint 7 yang sekarang boleh kosong kalau `legs` diisi.

| Peran | Nama | Setuju |
| --- | --- | --- |
| Frontend | Arya | [ ] |
| Backend 1 | Delvin | [ ] |
| Backend 2 | Felix | [ ] |
| AI | Jeremy | [ ] |

| Bagian | Yang ditambah |
| --- | --- |
| 3. Kota | `code`, `province`, `island`, `utcOffset`, `latitude`, `longitude` |
| 4. Transportasi | Query `timeWindow`; kolom `via` dan `facilities` |
| 5. Hotel | `type`, `rating`, `description` |
| 7. Bundle | `legs` dan `includeAttraction` |
| `Plan.items` | `mode`, `fromCity`, `city`; jam ditulis menurut zona kotanya |
| `repairOptions.changes` | `mode` |
| 9. Daftar rencana | `isFinished` |
| 21. Hapus rencana | Endpoint baru |

Dua hal dari usulan 30 Desember belum atau tidak dibuat:

- **`/api/trains`, `/api/flights`, `/api/buses` belum dibuat.** Halaman dan agen memakai `GET /api/transports` dengan `mode` dan `timeWindow`.
- **`stops` dan `legSequence` tidak dibuat.** Urutan kota sudah terbaca dari `fromCity`, `city`, dan `dependsOnItemId`, jadi tidak ada data ganda yang harus dijaga tetap sama saat pesanan diganti.
