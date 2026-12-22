# Kontrak API dan tools TRAVELWAEEE

Dec 17, 2026 · @Septyo

Kontrak antara frontend dan backend. Setiap tool agen memanggil fungsi yang sama dengan salah satu endpoint di sini, jadi daftar tools di bagian akhir diturunkan langsung dari kontrak ini.

## Aturan umum

Semua endpoint menjawab dengan tiga kunci yang sama: `status`, `message`, dan `data`. Tidak ada `meta` atau pembungkus lain.

**Berhasil:**

```json
{
  "status": "success",
  "message": "Ditemukan 12 perjalanan",
  "data": { "...": "..." }
}
```

**Gagal:** `data` berisi `code` untuk dibaca frontend dan agen, ditambah info tambahan bila ada.

```json
{
  "status": "error",
  "message": "PIN salah. Sisa 2 percobaan.",
  "data": { "code": "PIN_WRONG", "attemptsLeft": 2 }
}
```

**Konvensi:**

- Base URL `/api`. Body dan respons JSON, nama kolom `camelCase`.
- Uang selalu rupiah bulat (`number`, tanpa desimal). Contoh: `1050000`.
- Tanggal `YYYY-MM-DD`. Waktu ISO 8601 lengkap dengan zona: `2027-02-05T06:10:00+07:00`.
- ID data induk berupa teks berawalan (`cty_`, `hub_`, `htl_`, `atr_`). ID transaksi berupa UUID.
- Daftar dikirim utuh, tanpa halaman. Pencarian mengembalikan maksimal 30 hasil yang sudah diurutkan.
- Login memakai Better Auth lewat `/api/auth/*`, di luar daftar endpoint di bawah. Sesi dibaca dari cookie di server, dan `userId` **tidak pernah** dikirim di body atau query.
- Semua masukan divalidasi dengan skema Zod di `packages/contracts`.

**Kode error:**

| HTTP | `data.code` | Kapan |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Masukan tidak sesuai skema. `data.fields` berisi kolom yang salah |
| 401 | `UNAUTHORIZED` | Belum login |
| 403 | `FORBIDDEN` | Data milik user lain, atau kunci admin salah |
| 404 | `NOT_FOUND` | Data tidak ada |
| 409 | `NOT_AVAILABLE` | Kursi, kamar, atau kuota tidak cukup saat ditahan. `data.items` berisi item yang habis |
| 409 | `PRICE_CHANGED` | Harga berubah sejak disetujui. `data.newTotal` berisi total baru |
| 409 | `INSUFFICIENT_BALANCE` | Saldo kurang. `data.shortfall` berisi kekurangannya |
| 409 | `APPROVAL_INVALID` | Persetujuan sudah dipakai, ditolak, atau isinya berubah |
| 410 | `APPROVAL_EXPIRED` | Persetujuan lewat 5 menit |
| 410 | `HOLD_EXPIRED` | Tahanan lewat 15 menit |
| 401 | `PIN_WRONG` | PIN salah. `data.attemptsLeft` berisi sisa percobaan |
| 423 | `PIN_LOCKED` | Salah PIN 3 kali. `data.lockedUntil` berisi waktu buka kunci |
| 422 | `BUDGET_NOT_MET` | Tidak ada bundle di bawah budget. `data.cheapestTotal` dan `data.suggestions` diisi |
| 500 | `INTERNAL_ERROR` | Kesalahan server. Pesan tidak membocorkan detail database |

## Daftar endpoint

35 endpoint, 19 di antaranya juga menjadi tool agen. Dua endpoint sengaja **bukan tool**: keputusan persetujuan dan konfirmasi PIN, karena hanya boleh dilakukan user dari tampilan.

| # | Method dan path | Kegunaan | Login | Tool agen | Prioritas |
| --- | --- | --- | --- | --- | --- |
| 1 | `GET /api/health` | Cek aplikasi dan koneksi database | Tidak | – | P0 |
| 2 | `GET /api/locations` | Cari kota, bandara, stasiun, terminal, area untuk isian asal dan tujuan | Tidak | `find_location` | P0 |
| 3 | `GET /api/cities/:cityId/areas` | Area menginap di satu kota beserta jarak ke titik penting | Tidak | `get_area_recommendations` | P0 |
| 4 | `GET /api/routes/search` | Cari pesawat, kereta, bus pada satu tanggal | Tidak | `search_routes` | P0 |
| 5 | `GET /api/routes/options/:optionId` | Detail satu pilihan perjalanan | Tidak | `get_route_detail` | P0 |
| 6 | `GET /api/hotels/search` | Cari hotel yang tersedia untuk semua malam | Tidak | `search_hotels` | P0 |
| 7 | `GET /api/hotels/:hotelId` | Detail hotel, tipe kamar, dan paket yang tersedia | Tidak | `get_hotel_detail` | P0 |
| 8 | `GET /api/hotels/:hotelId/reviews` | Daftar ulasan hotel | Tidak | – | P1 |
| 9 | `GET /api/attractions/search` | Cari tempat wisata yang buka pada tanggal tertentu | Tidak | `search_attractions` | P1 |
| 10 | `GET /api/attractions/:attractionId` | Detail tempat wisata dan jenis tiketnya | Tidak | `get_attraction_detail` | P1 |
| 11 | `GET /api/me` | Profil dan saldo | Ya | – | P0 |
| 12 | `GET /api/travelers` | Traveler tersimpan | Ya | `list_travelers` | P0 |
| 13 | `POST /api/travelers` | Tambah traveler | Ya | – | P1 |
| 14 | `GET /api/wallet` | Saldo, dan cukup atau tidak untuk jumlah tertentu | Ya | `get_wallet_summary` | P0 |
| 15 | `POST /api/trip-briefs` | Simpan ringkasan perjalanan | Ya | `save_trip_brief` | P0 |
| 16 | `POST /api/trip-briefs/:briefId/bundles` | Susun 3 bundle dari ringkasan | Ya | `build_bundles` | P0 |
| 17 | `POST /api/plans` | Buat rencana perjalanan kosong (pesan manual) | Ya | – | P0 |
| 18 | `GET /api/plans/:planId` | Isi rencana perjalanan, total, catatan jadwal | Ya | `get_plan` | P0 |
| 19 | `POST /api/plans/:planId/items` | Tambah item ke rencana | Ya | – | P0 |
| 20 | `DELETE /api/plans/:planId/items/:itemId` | Hapus item dari rencana | Ya | – | P0 |
| 21 | `POST /api/plans/:planId/replace-item` | Ganti satu komponen dengan batasan baru | Ya | `modify_bundle` | P0 |
| 22 | `PUT /api/plans/:planId/passengers` | Isi penumpang dari traveler tersimpan | Ya | `set_plan_passengers` | P0 |
| 23 | `POST /api/plans/:planId/approvals` | Minta persetujuan rencana | Ya | `request_plan_approval` | P0 |
| 24 | `GET /api/approvals/:approvalId` | Isi kartu persetujuan | Ya | – | P0 |
| 25 | `POST /api/approvals/:approvalId/decision` | User menyetujui atau menolak | Ya | **Bukan tool** | P0 |
| 26 | `POST /api/plans/:planId/hold` | Cek ulang dan tahan 15 menit | Ya | `hold_plan` | P0 |
| 27 | `POST /api/plans/:planId/payment-request` | Siapkan kartu pembayaran | Ya | `request_payment` | P0 |
| 28 | `POST /api/payments/confirm` | Bayar dengan PIN | Ya | **Bukan tool** | P0 |
| 29 | `GET /api/bookings` | Daftar pesanan | Ya | – | P0 |
| 30 | `GET /api/bookings/:bookingId` | Detail pesanan dan e-tiket | Ya | `get_booking` | P0 |
| 31 | `POST /api/agent/sessions` | Mulai percakapan | Ya | – | P0 |
| 32 | `GET /api/agent/sessions/:sessionId` | Riwayat percakapan | Ya | – | P0 |
| 33 | `POST /api/agent/sessions/:sessionId/messages` | Kirim pesan, jawaban streaming | Ya | – | P0 |
| 34 | `POST /api/dev/reset` | Kembalikan data demo | Admin | – | P1 |
| 35 | `POST /api/dev/scenarios/:name` | Jalankan skenario demo, mis. `kursi-habis` | Admin | – | P0 |

**Pesan manual memakai jalur yang sama dengan agen.** Saat user menekan “Pesan sekarang” di halaman manual, frontend memanggil #23 lalu #25 dengan keputusan setuju, kemudian #26, #27, dan #28. Jadi tidak ada jalur pemesanan khusus untuk agen.

## Lokasi dan transportasi

### `GET /api/locations`

Query: `q` (wajib, min. 2 huruf), `types` (opsional: `city,hub,area`).

```json
{
  "status": "success",
  "message": "Ditemukan 3 lokasi",
  "data": {
    "items": [
      { "id": "cty_yogyakarta", "type": "city", "name": "Yogyakarta", "cityId": "cty_yogyakarta" },
      { "id": "hub_yk", "type": "hub", "hubType": "stasiun", "code": "YK", "name": "Stasiun Tugu", "cityId": "cty_yogyakarta" },
      { "id": "area_malioboro", "type": "area", "name": "Malioboro", "cityId": "cty_yogyakarta" }
    ]
  }
}
```

### `GET /api/cities/:cityId/areas`

```json
{
  "status": "success",
  "message": "3 area menginap di Yogyakarta",
  "data": {
    "city": { "id": "cty_yogyakarta", "name": "Yogyakarta" },
    "areas": [
      {
        "id": "area_malioboro",
        "name": "Malioboro",
        "description": "Pusat belanja dan kuliner, dekat Stasiun Tugu",
        "tags": ["belanja", "kuliner", "ramah keluarga"],
        "landmarks": [
          { "name": "Stasiun Tugu", "distanceKm": 0.8, "minutes": 6 },
          { "name": "Bandara YIA", "distanceKm": 45.2, "minutes": 60 }
        ],
        "hotelPriceFrom": 350000
      }
    ]
  }
}
```

### `GET /api/routes/search`

| Query | Tipe | Wajib | Keterangan |
| --- | --- | --- | --- |
| `from`, `to` | string | Ya | ID kota atau ID simpul |
| `date` | `YYYY-MM-DD` | Ya | Tanggal berangkat |
| `adults` | number | Ya | Minimal 1 |
| `childAges` | string | Tidak | Usia anak dipisah koma, mis. `8,5` |
| `infants` | number | Tidak | Jumlah bayi, default 0 |
| `modes` | string | Tidak | `pesawat,kereta,bus`. Default semua |
| `class` | string | Tidak | `ekonomi`, `bisnis`, `eksekutif` |
| `directOnly` | boolean | Tidak | Default `false` |
| `departAfter`, `departBefore` | `HH:mm` | Tidak | Batas jam berangkat |
| `sort` | string | Tidak | `termurah` (default), `tercepat`, `paling_pagi` |

`optionId` adalah kunci yang dibuat backend dari perjalanan dan kelas. Kunci ini dipakai untuk melihat detail dan menambah ke rencana.

```json
{
  "status": "success",
  "message": "Ditemukan 14 pilihan perjalanan",
  "data": {
    "passengers": { "adult": 2, "child": 2, "infant": 0 },
    "options": [
      {
        "optionId": "opt.trp_ka72_20270205.eksekutif",
        "mode": "kereta",
        "legs": [
          {
            "tripId": "trp_ka72_20270205",
            "operator": { "id": "op_keretanusa", "name": "Kereta Nusa", "logoUrl": "/img/op_keretanusa.png" },
            "number": "KA 72",
            "from": { "hubId": "hub_gmr", "code": "GMR", "name": "Stasiun Gambir", "city": "Jakarta" },
            "to": { "hubId": "hub_yk", "code": "YK", "name": "Stasiun Tugu", "city": "Yogyakarta" },
            "departAt": "2027-02-05T06:45:00+07:00",
            "arriveAt": "2027-02-05T13:10:00+07:00",
            "durationMinutes": 385,
            "class": "eksekutif"
          }
        ],
        "transits": [],
        "totalDurationMinutes": 385,
        "baggage": { "cabinKg": 20, "checkedKg": 0 },
        "pricePerPax": { "adult": 620000, "child": 620000, "infant": 0 },
        "totalPrice": 2480000,
        "seatsLeft": 3,
        "flags": ["seats_low"]
      }
    ]
  }
}
```

### `GET /api/routes/options/:optionId`

Query penumpang sama seperti pencarian. `data` berisi satu `option` seperti di atas, ditambah:

```json
{
  "fareRules": { "refundable": true, "refundFeePercent": 25, "reschedulable": true, "rescheduleFee": 50000, "mealIncluded": false },
  "facilities": ["AC", "colokan", "toilet"],
  "passengerRules": [
    { "type": "infant", "maxAge": 2, "pricePercent": 0, "getsSeat": false },
    { "type": "child", "minAge": 3, "maxAge": 11, "pricePercent": 100, "getsSeat": true }
  ]
}
```

## Hotel dan tempat wisata

### `GET /api/hotels/search`

| Query | Tipe | Wajib | Keterangan |
| --- | --- | --- | --- |
| `cityId` atau `areaId` | string | Salah satu | Lokasi pencarian |
| `checkIn`, `checkOut` | `YYYY-MM-DD` | Ya | `checkOut` harus setelah `checkIn` |
| `adults` | number | Ya | Minimal 1 |
| `childAges` | string | Tidak | Mis. `8,5` |
| `rooms` | number | Tidak | Kosong = dihitung otomatis dari kapasitas |
| `minStar` | number | Tidak | 1–5 |
| `maxPricePerNight` | number | Tidak | Rupiah per kamar per malam |
| `facilities` | string | Tidak | Mis. `kolam_renang,parkir` |
| `breakfast` | boolean | Tidak | Hanya paket dengan sarapan |
| `near` | string | Tidak | ID simpul atau tempat wisata untuk menghitung jarak |
| `sort` | string | Tidak | `termurah` (default), `rating`, `terdekat` |

```json
{
  "status": "success",
  "message": "Ditemukan 6 hotel tersedia untuk 2 malam",
  "data": {
    "nights": 2,
    "hotels": [
      {
        "hotelId": "htl_griya_malioboro",
        "name": "Griya Malioboro Hotel",
        "type": "hotel",
        "star": 3,
        "area": { "id": "area_malioboro", "name": "Malioboro" },
        "photoUrl": "/img/htl_griya_malioboro_1.jpg",
        "rating": { "score": 8.6, "count": 1520 },
        "distance": { "to": "Stasiun Tugu", "km": 1.2, "minutes": 10 },
        "facilities": ["wifi", "kolam_renang", "parkir"],
        "cheapest": {
          "rateId": "rate_griya_family_bf",
          "roomName": "Family Room",
          "roomsNeeded": 1,
          "breakfast": true,
          "pricePerNight": 685000,
          "totalPrice": 1370000,
          "roomsLeft": 2,
          "freeCancelUntil": "2027-02-02"
        },
        "flags": ["rooms_low"]
      }
    ]
  }
}
```

### `GET /api/hotels/:hotelId`

Query: `checkIn`, `checkOut`, `adults`, `childAges`.

```json
{
  "status": "success",
  "message": "Detail hotel",
  "data": {
    "hotel": {
      "hotelId": "htl_griya_malioboro",
      "name": "Griya Malioboro Hotel",
      "star": 3,
      "address": "Jl. Fiktif No. 12, Malioboro",
      "photos": ["/img/htl_griya_malioboro_1.jpg"],
      "description": "Hotel keluarga 5 menit berjalan kaki dari Malioboro.",
      "facilities": ["wifi", "kolam_renang", "parkir", "restoran"],
      "policies": { "checkIn": "14:00", "checkOut": "12:00", "children": "Anak di bawah 6 tahun gratis tanpa kasur tambahan" }
    },
    "rooms": [
      {
        "roomId": "rm_griya_family",
        "name": "Family Room",
        "beds": "1 king + 1 single",
        "maxAdults": 2,
        "maxChildren": 2,
        "sizeM2": 32,
        "rates": [
          {
            "rateId": "rate_griya_family_bf",
            "name": "Dengan sarapan",
            "breakfast": true,
            "refundable": true,
            "freeCancelUntil": "2027-02-02",
            "nightlyPrices": [{ "date": "2027-02-05", "price": 685000 }, { "date": "2027-02-06", "price": 685000 }],
            "roomsNeeded": 1,
            "totalPrice": 1370000,
            "roomsLeft": 2
          }
        ]
      }
    ],
    "reviewSummary": {
      "score": 8.6,
      "count": 1520,
      "latest": [{ "score": 9, "text": "Bersih dan dekat Malioboro", "guestType": "keluarga", "alias": "R***a" }]
    }
  }
}
```

### `GET /api/hotels/:hotelId/reviews` (P1)

Query: `guestType` opsional. `data.reviews` berisi daftar seperti `reviewSummary.latest`.

### `GET /api/attractions/search` (P1)

Query: `cityId` (wajib), `date` (wajib), `adults`, `childAges`, `category`, `near` (ID hotel).

```json
{
  "status": "success",
  "message": "8 tempat wisata buka pada 6 Februari",
  "data": {
    "attractions": [
      {
        "attractionId": "atr_tamansari",
        "name": "Taman Sari",
        "category": "sejarah",
        "area": { "id": "area_kraton", "name": "Kraton" },
        "openHours": { "open": "09:00", "close": "15:00" },
        "durationMinutes": 90,
        "distance": { "to": "Griya Malioboro Hotel", "km": 2.1, "minutes": 12 },
        "priceFrom": { "adult": 30000, "child": 15000 },
        "totalPrice": 90000,
        "quotaLeft": 120
      }
    ]
  }
}
```

### `GET /api/attractions/:attractionId` (P1)

Query: `date`. `data` berisi detail atraksi seperti di atas, ditambah `tickets`: `ticketId`, `name`, `priceAdult`, `priceChild`, `childAgeRange`, `sessions`, `quotaLeft`, `entryInstructions`, `refundable`.

## Rencana perjalanan, persetujuan, pembayaran, dan pesanan

Bundle dari agen dan keranjang manual memakai objek yang sama: **Plan**. Semua endpoint di bagian ini mengembalikan Plan dalam bentuk berikut.

```json
{
  "planId": "5b1c…",
  "source": "agent",
  "label": "Seimbang",
  "status": "draft",
  "passengers": {
    "adult": 2, "child": 2, "infant": 0,
    "list": [{ "travelerId": "9a2e…", "name": "Rina Wulandari", "type": "adult", "age": 34 }]
  },
  "items": [
    { "itemId": "i1", "type": "transport", "optionId": "opt.trp_ka72_20270205.eksekutif", "summary": "KA 72 Gambir → Tugu, eksekutif", "startAt": "2027-02-05T06:45:00+07:00", "endAt": "2027-02-05T13:10:00+07:00", "quantity": 4, "subtotal": 2480000 },
    { "itemId": "i2", "type": "hotel", "rateId": "rate_griya_family_bf", "summary": "Griya Malioboro, Family Room, sarapan", "checkIn": "2027-02-05", "checkOut": "2027-02-07", "rooms": 1, "nights": 2, "subtotal": 1370000 },
    { "itemId": "i3", "type": "transport", "optionId": "opt.trp_ka73_20270207.eksekutif", "summary": "KA 73 Tugu → Gambir, eksekutif", "startAt": "2027-02-07T15:00:00+07:00", "endAt": "2027-02-07T21:25:00+07:00", "quantity": 4, "subtotal": 1560000 }
  ],
  "pricing": { "transport": 4040000, "hotel": 1370000, "attraction": 0, "serviceFee": 10000, "total": 5420000, "perPerson": 1355000, "budget": 6000000, "budgetLeft": 580000 },
  "notes": [{ "code": "arrive_before_checkin", "text": "Tiba 13.10, check-in mulai 14.00", "severity": "info" }],
  "feasible": true,
  "heldUntil": null,
  "reason": "Kereta pagi tiba sebelum check-in dan hotel 10 menit dari stasiun."
}
```

`status`: `draft` → `approved` → `held` → `paid`, atau `expired`. Semua angka di `pricing` dan `notes` dihitung backend. `reason` hanya diisi untuk bundle dari agen.

### `POST /api/trip-briefs`

Body:

```json
{
  "purpose": "liburan",
  "originId": "cty_jakarta",
  "destinationId": "cty_yogyakarta",
  "departDate": "2027-02-05",
  "tripType": "pulang_pergi",
  "returnDate": "2027-02-07",
  "adults": 2,
  "childAges": [8, 5],
  "infants": 0,
  "modes": ["pesawat", "kereta", "bus"],
  "needHotel": true,
  "areaId": "area_malioboro",
  "requiredFacilities": [],
  "budget": 6000000,
  "priority": "seimbang"
}
```

`data`: `{ "briefId": "…", "brief": { … }, "missingFields": [] }`. Kolom yang kosong boleh dikirim sebagai `null`, dan namanya muncul di `missingFields`.

### `POST /api/trip-briefs/:briefId/bundles`

Body kosong. Berhasil: `data.bundles` berisi 3 Plan berlabel Hemat, Seimbang, Nyaman. Bila tidak ada yang masuk budget, status `error` dengan `BUDGET_NOT_MET`:

```json
{
  "status": "error",
  "message": "Tidak ada kombinasi di bawah Rp6.000.000",
  "data": {
    "code": "BUDGET_NOT_MET",
    "cheapestTotal": 6480000,
    "suggestions": [
      { "type": "change_dates", "text": "Berangkat Kamis 4 Februari, total Rp5.750.000" },
      { "type": "change_mode", "text": "Bus malam pulang-pergi, total Rp5.200.000" }
    ]
  }
}
```

### `POST /api/plans`

Body: `{ "adults": 2, "childAges": [8, 5], "infants": 0, "budget": null }`. `data.plan` berisi Plan kosong dengan `source: "manual"`.

### `GET /api/plans/:planId`

`data.plan`.

### `POST /api/plans/:planId/items`

Body salah satu dari:

```json
{ "type": "transport", "optionId": "opt.trp_ka72_20270205.eksekutif" }
{ "type": "hotel", "rateId": "rate_griya_family_bf", "checkIn": "2027-02-05", "checkOut": "2027-02-07", "rooms": 1 }
{ "type": "attraction", "ticketId": "tkt_tamansari_reguler", "date": "2027-02-06" }
```

Jumlah kursi dan tiket mengikuti `plan.passengers`. `data.plan` berisi Plan terbaru, termasuk `notes` bila jadwal antar item tidak cocok.

### `DELETE /api/plans/:planId/items/:itemId`

`data.plan`.

### `POST /api/plans/:planId/replace-item`

Body:

```json
{
  "itemId": "i3",
  "constraints": { "departAfter": "15:00", "modes": ["kereta"], "class": null, "minStar": null, "facilities": [], "breakfast": null, "maxPrice": null, "areaId": null }
}
```

Backend mencari pengganti terbaik yang tetap lolos aturan kelayakan. `data`: `{ "plan": { … }, "replaced": { "before": "KA 73 15.00", "after": "KA 77 17.30" }, "priceDifference": 120000 }`.

### `PUT /api/plans/:planId/passengers`

Body: `{ "passengers": [{ "travelerId": "9a2e…" }, { "fullName": "Budi Santoso", "title": "Tn", "birthDate": "1990-03-14" }] }`. Jumlah dan tipe (dihitung dari usia pada tanggal berangkat) harus cocok dengan `plan.passengers`. `data.plan`.

### `POST /api/plans/:planId/approvals`

Body kosong. `data`: `{ "approvalId": "…", "kind": "plan", "status": "pending", "expiresAt": "…", "plan": { … } }`.

### `GET /api/approvals/:approvalId`

`data`: approval beserta salinan Plan yang diminta disetujui.

### `POST /api/approvals/:approvalId/decision`

Body: `{ "decision": "approve" }` atau `{ "decision": "reject", "note": "pulangnya sore saja" }`. `data`: `{ "status": "approved" }`. **Hanya dari tampilan, bukan tool.**

### `POST /api/plans/:planId/hold`

Body: `{ "approvalId": "…" }`. Backend memeriksa persetujuan, kelengkapan penumpang, ketersediaan, dan harga, lalu menahan semua item 15 menit. `data`: `{ "plan": { …, "status": "held" }, "heldUntil": "…" }`. Bila ada yang habis:

```json
{
  "status": "error",
  "message": "Kursi KA 72 eksekutif tinggal 2, kurang 2",
  "data": {
    "code": "NOT_AVAILABLE",
    "items": [{ "itemId": "i1", "needed": 4, "left": 2 }],
    "replacements": [{ "itemId": "i1", "optionId": "opt.trp_ka74_20270205.eksekutif", "summary": "KA 74 08.15", "priceDifference": 0 }]
  }
}
```

### `POST /api/plans/:planId/payment-request`

Body kosong. Plan harus berstatus `held`. `data`: `{ "approvalId": "…", "kind": "payment", "amount": 5420000, "balance": 8000000, "enough": true, "expiresAt": "…" }`.

### `POST /api/payments/confirm`

Body: `{ "approvalId": "…", "pin": "123456", "idempotencyKey": "…" }`. Dijalankan dalam satu transaksi database. Panggilan ulang dengan `idempotencyKey` yang sama mengembalikan hasil yang sama tanpa memotong saldo lagi. **Hanya dari tampilan, bukan tool.**

`data`: `{ "bookingId": "…", "planId": "…", "balanceAfter": 2580000 }`.

### `GET /api/bookings` dan `GET /api/bookings/:bookingId`

Daftar: `data.bookings` berisi `bookingId`, `title`, `startDate`, `total`, `status`. Detail:

```json
{
  "bookingId": "…",
  "status": "confirmed",
  "total": 5420000,
  "paidAt": "2027-01-10T10:09:00+07:00",
  "items": [
    {
      "type": "transport",
      "code": "TWX7K2P",
      "status": "confirmed",
      "summary": "KA 72 Gambir → Tugu, eksekutif",
      "startAt": "2027-02-05T06:45:00+07:00",
      "passengers": ["Rina Wulandari", "Budi Santoso", "Dimas", "Laras"],
      "qrData": "TWX7K2P-…",
      "instructions": "Datang 60 menit sebelum keberangkatan"
    }
  ]
}
```

## Akun, agen, dan demo

### `GET /api/health`

`data`: `{ "database": "ok" }`. Bila database tidak terjangkau, jawabannya `500 INTERNAL_ERROR`.

### `GET /api/me`

`data`: `{ "userId": "…", "fullName": "Rina Wulandari", "email": "rina@demo.travelwaeee.id", "balance": 8000000 }`.

### `GET /api/travelers` dan `POST /api/travelers`

`data.travelers`: `[{ "travelerId": "…", "title": "Ny", "fullName": "Rina Wulandari", "birthDate": "1992-07-03", "relation": "diri sendiri" }]`. Body `POST` berisi satu traveler tanpa `travelerId`.

### `GET /api/wallet`

Query: `amount` opsional. `data`: `{ "balance": 8000000, "amount": 5420000, "enough": true, "shortfall": 0 }`.

### `POST /api/agent/sessions`

Body kosong. `data`: `{ "sessionId": "…" }`.

### `GET /api/agent/sessions/:sessionId`

`data`: `{ "sessionId": "…", "messages": [ … ] }`. `messages` memakai format pesan AI SDK, sehingga bisa langsung dipakai `useChat` sebagai pesan awal.

### `POST /api/agent/sessions/:sessionId/messages`

**Satu-satunya pengecualian format respons.** Endpoint ini mengirim stream protokol AI SDK, bukan `status/message/data`. Error yang terjadi sebelum stream dimulai (belum login, sesi tidak ada, body salah) tetap memakai format biasa.

Body:

```json
{
  "message": { "role": "user", "parts": [{ "type": "text", "text": "Liburan keluarga ke Jogja 5–7 Februari, budget 6 juta" }] },
  "resume": null
}
```

`resume` diisi `{ "approvalId": "…" }` setelah user memutuskan persetujuan atau setelah pembayaran berhasil, supaya agen melanjutkan pekerjaannya.

| Bagian stream | Isi | Tampilan di frontend |
| --- | --- | --- |
| `text` | Jawaban agen, bertahap | Gelembung chat |
| `tool-<nama>` | Panggilan tool dan statusnya: berjalan, selesai, error | Baris jejak kerja |
| `data-brief` | Ringkasan perjalanan terbaru | Panel ringkasan terisi |
| `data-bundles` | Daftar `planId` bundle | 3 kartu bundle (detail diambil dari `GET /api/plans/:planId`) |
| `data-approval` | `{ approvalId, kind }` | Kartu persetujuan atau kartu pembayaran |

### `POST /api/dev/reset` dan `POST /api/dev/scenarios/:name`

Hanya aktif kalau `DEMO_MODE=true` dan header `x-admin-secret` berisi `ADMIN_SECRET`. Skenario yang disiapkan: `kursi-habis` (kursi kereta pilihan bundle Seimbang tinggal 2), `harga-naik` (harga hotel naik setelah persetujuan). `data`: `{ "applied": "kursi-habis" }`.

## Daftar tools LLM

Setiap tool memanggil fungsi `packages/core` yang sama dengan endpointnya, dan mengembalikan format yang sama: `status`, `message`, `data`. Bedanya hanya isi `data` yang diringkas untuk agen: maksimal 5 pilihan per pencarian dan tanpa kolom tampilan seperti URL foto. `userId` diambil dari sesi, tidak pernah dari masukan tool.

Kolom **Deskripsi** ditulis apa adanya ke deklarasi tool untuk Gemini.

| # | Tool | Deskripsi | Endpoint | Jenis |
| --- | --- | --- | --- | --- |
| 1 | `find_location` | Cari ID kota, bandara, stasiun, terminal, atau area dari nama yang disebut user, misalnya “Jogja” atau “Gambir”. Panggil ini sebelum tool lain yang membutuhkan ID lokasi. | `GET /api/locations` | Baca |
| 2 | `get_area_recommendations` | Daftar area menginap di kota tujuan beserta jarak ke stasiun, bandara, dan tempat penting. Pakai saat user belum memilih area atau meminta saran lokasi. | `GET /api/cities/:cityId/areas` | Baca |
| 3 | `search_routes` | Cari pesawat, kereta, dan bus antara dua lokasi pada satu tanggal untuk jumlah penumpang tertentu. Mengembalikan maksimal 5 pilihan beserta harga total untuk semua penumpang. | `GET /api/routes/search` | Baca |
| 4 | `get_route_detail` | Detail satu pilihan perjalanan: bagasi, aturan refund dan reschedule, serta aturan tiket anak dan bayi. | `GET /api/routes/options/:optionId` | Baca |
| 5 | `search_hotels` | Cari hotel yang kamarnya tersedia untuk semua malam di kota atau area tertentu. Jumlah kamar dihitung otomatis dari jumlah tamu. Mengembalikan maksimal 5 hotel. | `GET /api/hotels/search` | Baca |
| 6 | `get_hotel_detail` | Detail hotel: tipe kamar, paket (sarapan, bisa refund), jam check-in dan check-out, kebijakan anak, dan ringkasan ulasan. | `GET /api/hotels/:hotelId` | Baca |
| 7 | `search_attractions` | Cari tempat wisata yang buka pada tanggal tertentu di kota tujuan, dengan harga tiket untuk seluruh rombongan. (P1) | `GET /api/attractions/search` | Baca |
| 8 | `get_attraction_detail` | Detail tempat wisata dan jenis tiketnya pada tanggal tertentu. (P1) | `GET /api/attractions/:attractionId` | Baca |
| 9 | `list_travelers` | Daftar traveler tersimpan milik user, berisi nama dan tanggal lahir. Pakai untuk mengisi penumpang tanpa bertanya ulang. | `GET /api/travelers` | Baca |
| 10 | `get_wallet_summary` | Saldo user dan apakah cukup untuk jumlah tertentu. | `GET /api/wallet` | Baca |
| 11 | `save_trip_brief` | Simpan ringkasan perjalanan dari percakapan. Hasilnya berisi `missingFields`: tanyakan kolom itu ke user, maksimal 2 pertanyaan sekaligus. | `POST /api/trip-briefs` | Tulis draf |
| 12 | `build_bundles` | Susun 3 bundle siap pesan (Hemat, Seimbang, Nyaman) dari ringkasan perjalanan yang lengkap. Semua harga dan kecocokan jadwal dihitung backend. Bila hasilnya `BUDGET_NOT_MET`, sampaikan saran dari hasil tool apa adanya. | `POST /api/trip-briefs/:briefId/bundles` | Tulis draf |
| 13 | `get_plan` | Isi satu bundle atau rencana perjalanan: item, total, biaya per orang, sisa budget, dan catatan jadwal. | `GET /api/plans/:planId` | Baca |
| 14 | `modify_bundle` | Ganti satu komponen bundle (misalnya kereta pulang atau hotel) sesuai batasan baru dari user. Total dihitung ulang dan persetujuan sebelumnya menjadi tidak berlaku. | `POST /api/plans/:planId/replace-item` | Tulis draf |
| 15 | `set_plan_passengers` | Isi penumpang rencana dari traveler tersimpan atau data yang diberikan user. Tipe dewasa, anak, dan bayi dihitung backend dari tanggal lahir. | `PUT /api/plans/:planId/passengers` | Tulis draf |
| 16 | `request_plan_approval` | Minta user menyetujui bundle yang dipilih. Setelah memanggil ini, berhenti dan tunggu keputusan user. Jangan menganggap bundle disetujui sebelum ada lanjutan dengan `approvalId`. | `POST /api/plans/:planId/approvals` | Butuh persetujuan |
| 17 | `hold_plan` | Cek ulang ketersediaan lalu tahan kursi dan kamar selama 15 menit. Hanya berhasil dengan `approvalId` yang sudah disetujui user. Bila ada yang habis, tawarkan pengganti dari hasil tool lalu minta persetujuan ulang. | `POST /api/plans/:planId/hold` | Butuh persetujuan |
| 18 | `request_payment` | Tampilkan kartu pembayaran untuk rencana yang sudah ditahan. User memasukkan PIN sendiri di kartu itu. Jangan pernah meminta atau menerima PIN di chat. | `POST /api/plans/:planId/payment-request` | Butuh persetujuan |
| 19 | `get_booking` | Status pesanan dan kode e-tiket setelah pembayaran berhasil. | `GET /api/bookings/:bookingId` | Baca |

**Bukan tool:** `POST /api/approvals/:approvalId/decision` dan `POST /api/payments/confirm`. Keduanya hanya bisa dipanggil dari tombol di tampilan, sehingga agen tidak pernah bisa menyetujui atau membayar atas nama user.

**Jenis:** *Baca* langsung dijalankan. *Tulis draf* menulis data yang belum mengikat uang. *Butuh persetujuan* membuat permintaan persetujuan, atau hanya berhasil dengan persetujuan yang sah.

## Payload setiap tool

Payload ditulis sebagai skema Zod, sehingga bisa langsung disalin ke `packages/contracts/src/tools.ts`. Kolom tanpa `.optional()` atau `.nullable()` wajib diisi. Teks di `.describe()` ikut dikirim ke Gemini sebagai penjelasan setiap kolom. Endpoint yang setara memakai skema yang sama untuk query atau body-nya.

```ts
import { z } from "zod";

const Id = z.string();
const DateStr = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const Time = z.string().regex(/^\d{2}:\d{2}$/);

const passengers = {
  adults: z.number().int().min(1).describe("Jumlah penumpang dewasa"),
  childAges: z.array(z.number().int().min(0).max(17)).default([])
    .describe("Usia setiap anak dalam tahun, mis. [8, 5]"),
  infants: z.number().int().min(0).default(0).describe("Jumlah bayi yang dipangku"),
};

// 1
export const findLocation = z.object({
  query: z.string().min(2).describe("Nama tempat sesuai ucapan user, mis. 'Jogja' atau 'Gambir'"),
  types: z.array(z.enum(["city", "hub", "area"])).optional().describe("Batasi jenis lokasi"),
});

// 2
export const getAreaRecommendations = z.object({
  cityId: Id.describe("ID kota dari find_location, mis. 'cty_yogyakarta'"),
});

// 3
export const searchRoutes = z.object({
  from: Id.describe("ID kota atau simpul asal"),
  to: Id.describe("ID kota atau simpul tujuan"),
  date: DateStr.describe("Tanggal berangkat"),
  ...passengers,
  modes: z.array(z.enum(["pesawat", "kereta", "bus"])).optional().describe("Kosongkan untuk semua moda"),
  class: z.enum(["ekonomi", "bisnis", "eksekutif"]).optional(),
  directOnly: z.boolean().optional().describe("true = tanpa transit"),
  departAfter: Time.optional().describe("Jam berangkat paling awal"),
  departBefore: Time.optional().describe("Jam berangkat paling akhir"),
  sort: z.enum(["termurah", "tercepat", "paling_pagi"]).optional(),
});

// 4
export const getRouteDetail = z.object({
  optionId: Id.describe("optionId dari hasil search_routes"),
  ...passengers,
});

// 5
export const searchHotels = z.object({
  cityId: Id.optional().describe("Isi cityId atau areaId"),
  areaId: Id.optional().describe("Isi cityId atau areaId"),
  checkIn: DateStr,
  checkOut: DateStr.describe("Harus setelah checkIn"),
  ...passengers,
  rooms: z.number().int().min(1).optional().describe("Kosongkan agar dihitung otomatis"),
  minStar: z.number().int().min(1).max(5).optional(),
  maxPricePerNight: z.number().int().optional().describe("Rupiah per kamar per malam"),
  facilities: z.array(z.string()).optional().describe("Mis. ['kolam_renang', 'parkir']"),
  breakfast: z.boolean().optional().describe("true = hanya paket dengan sarapan"),
  near: Id.optional().describe("ID simpul atau tempat wisata untuk menghitung jarak"),
  sort: z.enum(["termurah", "rating", "terdekat"]).optional(),
}).refine((v) => v.cityId || v.areaId, "Isi cityId atau areaId");

// 6
export const getHotelDetail = z.object({
  hotelId: Id,
  checkIn: DateStr,
  checkOut: DateStr,
  ...passengers,
});

// 7 (P1)
export const searchAttractions = z.object({
  cityId: Id,
  date: DateStr.describe("Tanggal kunjungan"),
  ...passengers,
  category: z.enum(["sejarah", "alam", "taman_bermain", "museum", "kuliner"]).optional(),
  near: Id.optional().describe("ID hotel untuk menghitung jarak"),
});

// 8 (P1)
export const getAttractionDetail = z.object({
  attractionId: Id,
  date: DateStr,
});

// 9
export const listTravelers = z.object({});

// 10
export const getWalletSummary = z.object({
  amount: z.number().int().min(0).optional().describe("Jumlah yang ingin dicek, mis. total bundle"),
});

// 11
export const saveTripBrief = z.object({
  purpose: z.enum(["liburan", "pekerjaan", "pulang_kampung"]).nullable(),
  originId: Id.nullable().describe("ID kota asal dari find_location"),
  destinationId: Id.nullable().describe("ID kota tujuan dari find_location"),
  tripType: z.enum(["pulang_pergi", "sekali_jalan"]).nullable(),
  departDate: DateStr.nullable(),
  returnDate: DateStr.nullable().describe("Kosongkan bila sekali jalan"),
  adults: z.number().int().min(1).nullable(),
  childAges: z.array(z.number().int().min(0).max(17)).default([]),
  infants: z.number().int().min(0).default(0),
  modes: z.array(z.enum(["pesawat", "kereta", "bus"])).default([]).describe("Kosong = semua moda"),
  needHotel: z.boolean().nullable(),
  areaId: Id.nullable().describe("Area menginap pilihan user"),
  requiredFacilities: z.array(z.string()).default([]),
  budget: z.number().int().min(0).nullable().describe("Total budget dalam rupiah untuk semua orang"),
  priority: z.enum(["hemat", "seimbang", "cepat"]).nullable(),
});

// 12
export const buildBundles = z.object({
  briefId: Id.describe("briefId dari save_trip_brief yang missingFields-nya kosong"),
});

// 13
export const getPlan = z.object({ planId: Id });

// 14
export const modifyBundle = z.object({
  planId: Id,
  itemId: Id.describe("Item yang diganti, dari get_plan"),
  constraints: z.object({
    departAfter: Time.optional(),
    departBefore: Time.optional(),
    modes: z.array(z.enum(["pesawat", "kereta", "bus"])).optional(),
    class: z.enum(["ekonomi", "bisnis", "eksekutif"]).optional(),
    minStar: z.number().int().min(1).max(5).optional(),
    facilities: z.array(z.string()).optional(),
    breakfast: z.boolean().optional(),
    maxPrice: z.number().int().optional().describe("Batas harga item pengganti"),
    areaId: Id.optional(),
  }).describe("Batasan baru dari user. Isi hanya yang disebut user"),
});

// 15
export const setPlanPassengers = z.object({
  planId: Id,
  passengers: z.array(z.union([
    z.object({ travelerId: Id.describe("ID dari list_travelers") }),
    z.object({
      title: z.enum(["Tn", "Ny", "Nn", "An"]),
      fullName: z.string().min(2),
      birthDate: DateStr,
    }),
  ])).min(1),
});

// 16
export const requestPlanApproval = z.object({ planId: Id });

// 17
export const holdPlan = z.object({
  planId: Id,
  approvalId: Id.describe("approvalId yang sudah disetujui user"),
});

// 18
export const requestPayment = z.object({ planId: Id });

// 19
export const getBooking = z.object({ bookingId: Id });
```

`POST /api/trip-briefs` memakai skema `saveTripBrief` yang sama, termasuk kolom `tripType`.
