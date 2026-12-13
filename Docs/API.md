# API BUYWAEE

Semua endpoint berada di `apps/web/app/api/` (Next.js Route Handlers). Skema request dan response ditulis dengan Zod di `packages/contracts`. Bentuk tabel ada di [SCHEMA.md](./SCHEMA.md).

## Aturan umum

- **Login** memakai Better Auth, yang menangani semua path `/api/auth/*` (konfigurasi di `apps/web/lib/auth.ts`). Halaman login memanggil `POST /api/auth/sign-in/email` dengan `{ "email", "password" }`, dan sesi tersimpan di cookie. Pendaftaran akun baru dimatikan; akun demo dibuat oleh seed.
- **`userId` selalu diambil dari sesi di server** (`auth.api.getSession`), tidak pernah dari isi request.
- **Uang** selalu rupiah bulat (`number`, tanpa desimal).
- **Validasi:** setiap masukan diperiksa dengan Zod. Kalau tidak cocok, server membalas `400 VALIDATION_ERROR`.
- **Bentuk error selalu sama:**

```json
{ "error": { "code": "OUT_OF_STOCK", "message": "Stok Termos 1L di Toko Dapur Kopi habis." } }
```

- **Daftar panjang** memakai `cursor`. Response menyertakan `nextCursor`, yang bernilai `null` kalau sudah habis.

### Kode error

| HTTP | Kode | Kapan |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Masukan tidak sesuai skema |
| 401 | `UNAUTHORIZED` | Belum login |
| 403 | `FORBIDDEN` | Data milik user lain, atau kunci admin salah |
| 404 | `NOT_FOUND` | Data tidak ada |
| 409 | `OUT_OF_STOCK` | Stok tidak cukup |
| 409 | `INSUFFICIENT_BALANCE` | Saldo tidak cukup |
| 409 | `PRICE_CHANGED` | Harga berubah sejak disetujui; pengguna harus menyetujui ulang |
| 410 | `APPROVAL_EXPIRED` | Persetujuan sudah lewat 5 menit |
| 409 | `APPROVAL_USED` | Persetujuan sudah dipakai atau sudah diputuskan |
| 401 | `PIN_WRONG` | PIN salah (response menyertakan sisa percobaan) |
| 423 | `PIN_LOCKED` | Salah PIN 3 kali, akun terkunci sementara |

## Daftar endpoint

| # | Method dan path | Kegunaan | Login | Prioritas |
| --- | --- | --- | --- | --- |
| 1 | `GET /api/health` | Cek aplikasi dan koneksi database | Tidak | P0 |
| 2 | `GET /api/categories` | Pohon kategori | Tidak | P0 |
| 3 | `GET /api/search` | Hasil pencarian (kartu listing) | Tidak | P0 |
| 4 | `GET /api/products/:productId` | Detail produk + semua toko yang menjualnya + ringkasan ulasan | Tidak | P0 |
| 5 | `GET /api/listings/:listingId/price-history` | Riwayat harga 30 hari | Tidak | P2 |
| 6 | `GET /api/me` | Profil, alamat, saldo | Ya | P0 |
| 7 | `GET /api/vouchers` | Voucher yang berlaku | Ya | P1 |
| 8 | `GET /api/cart` | Isi keranjang per toko | Ya | P0 |
| 9 | `POST /api/cart/items` | Tambah barang | Ya | P0 |
| 10 | `PATCH /api/cart/items/:itemId` | Ubah jumlah | Ya | P0 |
| 11 | `DELETE /api/cart/items/:itemId` | Hapus barang | Ya | P0 |
| 12 | `POST /api/cart/optimize` | Checkout hemat: pilihan susunan toko, kurir, voucher | Ya | P0 |
| 13 | `POST /api/checkout` | Buat checkout tertunda + persetujuan pembayaran | Ya | P0 |
| 14 | `GET /api/approvals/:approvalId` | Isi kartu persetujuan | Ya | P0 |
| 15 | `POST /api/approvals/:approvalId/decision` | Setujui atau tolak daftar belanja | Ya | P0 |
| 16 | `POST /api/payments/confirm` | Bayar dengan PIN | Ya | P0 |
| 17 | `GET /api/orders` | Daftar pesanan | Ya | P0 |
| 18 | `GET /api/orders/:orderId` | Detail pesanan + riwayat pengiriman | Ya | P1 |
| 19 | `POST /api/agent/sessions` | Mulai percakapan baru | Ya | P0 |
| 20 | `GET /api/agent/sessions/:sessionId` | Riwayat pesan (untuk membuka ulang chat) | Ya | P0 |
| 21 | `POST /api/agent/sessions/:sessionId/messages` | Kirim pesan ke agen, jawaban berupa streaming | Ya | P0 |
| 22 | `POST /api/dev/reset` | Kembalikan data demo ke awal | Kunci admin | P1 |
| 23 | `POST /api/dev/scenarios/:name` | Jalankan skenario demo, misalnya `stok-termos-habis` | Kunci admin | P1 |

Endpoint 22 dan 23 hanya aktif kalau `DEMO_MODE=true`, dan wajib menyertakan header `x-admin-secret` berisi `ADMIN_SECRET`. Di luar daftar ini, `/api/auth/*` ditangani Better Auth.

---

## Katalog

### `GET /api/search`

Query: `q`, `category?`, `minPrice?`, `maxPrice?`, `sort?` (`relevan` | `termurah` | `terlaris` | `rating`), `cursor?`

```json
{
  "items": [
    {
      "listingId": "lst_dapurkopi_bx150",
      "productId": "prd_blendix_bx150",
      "title": "BLENDER BLENDIX BX-150 ORIGINAL 1,5L",
      "imageUrl": "/img/prd_blendix_bx150.png",
      "price": 389000,
      "salePrice": 349000,
      "ratingAvg": 4.8,
      "ratingCount": 212,
      "soldCount": 540,
      "shop": { "id": "shp_dapurkopi", "name": "Dapur Kopi", "city": "Jakarta", "tier": "star" }
    }
  ],
  "nextCursor": "..."
}
```

### `GET /api/products/:productId`

```json
{
  "product": {
    "id": "prd_blendix_bx150",
    "name": "Blendix BX-150 1,5 L",
    "brand": "Blendix",
    "category": { "id": "cat_blender", "name": "Blender" },
    "description": "...",
    "specs": { "kapasitas_liter": 1.5, "daya_watt": 350 },
    "imageUrl": "/img/prd_blendix_bx150.png"
  },
  "listings": [
    {
      "listingId": "lst_dapurkopi_bx150",
      "shop": { "id": "shp_dapurkopi", "name": "Dapur Kopi", "city": "Jakarta", "tier": "star" },
      "price": 389000,
      "salePrice": 349000,
      "stock": 12,
      "ratingAvg": 4.8,
      "ratingCount": 212
    }
  ],
  "reviewSummary": {
    "distribution": { "1": 2, "2": 1, "3": 5, "4": 40, "5": 164 },
    "latest": [{ "rating": 5, "body": "...", "reviewerAlias": "R***a" }]
  }
}
```

### `GET /api/listings/:listingId/price-history` (P2)

```json
{
  "points": [{ "date": "2026-11-21", "price": 349000 }],
  "lowest30d": 329000,
  "isFakeDiscount": true
}
```

## Akun

### `GET /api/me`

```json
{
  "id": "…",
  "fullName": "Rina Pelaku UMKM",
  "city": { "id": "cty_yogyakarta", "name": "Kota Yogyakarta" },
  "address": "Jl. …",
  "balance": 3500000
}
```

### `GET /api/vouchers`

Mengembalikan voucher yang aktif pada `DEMO_NOW`. Bentuk tiap item: `{ id, code, title, slot, shopId, discountType, discountValue, maxDiscount, minSpend, endAt }`.

## Keranjang dan checkout

### `GET /api/cart`

```json
{
  "groups": [
    {
      "shop": { "id": "shp_dapurkopi", "name": "Dapur Kopi" },
      "items": [
        { "id": "…", "listingId": "lst_dapurkopi_bx150", "title": "…", "unitPrice": 349000, "qty": 1, "stock": 12, "addedBy": "agent" }
      ],
      "subtotal": 349000
    }
  ],
  "itemsTotal": 349000
}
```

### `POST /api/cart/items`

Body: `{ "listingId": "lst_…", "qty": 1 }`. Kalau barang yang sama sudah ada di keranjang, jumlahnya ditambah.

### `PATCH /api/cart/items/:itemId`

Body: `{ "qty": 2 }`

### `POST /api/cart/optimize`

Body: `{ "mode": "hemat" }` (`hemat` | `seimbang` | `cepat`).

Server membaca isi keranjang, lalu mencari susunan toko untuk barang yang sama, kurir, dan voucher dengan total terbaik. Response berisi 2–3 opsi. Opsi pertama selalu susunan keranjang asli sebagai pembanding.

```json
{
  "options": [
    {
      "label": "Keranjang kamu",
      "items": [{ "listingId": "lst_…", "qty": 1 }],
      "couriers": { "shp_dapurkopi": "cur_kilat_reg" },
      "vouchers": { "platform": null, "shipping": null, "seller": {} },
      "itemsSubtotal": 470000,
      "shippingTotal": 49000,
      "discountTotal": 0,
      "grandTotal": 519000,
      "etdMaxDays": 3
    },
    { "label": "Semua dari satu toko", "grandTotal": 495000, "...": "…" },
    { "label": "Paling hemat", "grandTotal": 493000, "savings": 26000, "reasons": ["Ongkir digabung di 1 toko", "Voucher HEMAT10"], "...": "…" }
  ]
}
```

### `POST /api/checkout`

Body: salah satu opsi dari `cart/optimize`, berisi `items`, `couriers`, dan `vouchers`, ditambah `idempotencyKey` (UUID buatan frontend).

Server **menghitung ulang** semua angka (tidak percaya total dari browser), membuat `checkouts` berstatus `pending_payment`, lalu membuat `approvals` jenis `payment` yang berlaku 5 menit.

```json
{
  "checkoutId": "…",
  "approvalId": "…",
  "breakdown": { "itemsSubtotal": 470000, "shippingTotal": 49000, "discountTotal": 26000, "grandTotal": 493000 },
  "expiresAt": "2026-12-20T09:05:00+07:00"
}
```

## Persetujuan dan pembayaran

### `GET /api/approvals/:approvalId`

Mengembalikan isi kartu persetujuan.

```json
{
  "id": "…",
  "kind": "list",
  "status": "pending",
  "expiresAt": "…",
  "payload": {
    "goal": "buka kedai kopi kecil",
    "budget": 3000000,
    "items": [
      { "name": "Grinder kopi", "qty": 1, "listingId": "lst_…", "title": "…", "unitPrice": 450000, "reason": "Kapasitas 250 g, rating 4,7 dari 300 ulasan" }
    ],
    "itemsTotal": 1810000
  }
}
```

Untuk `kind: "payment"`, isi `payload` sama dengan `breakdown` dan pilihan dari `POST /api/checkout`.

### `POST /api/approvals/:approvalId/decision`

Hanya untuk persetujuan **daftar belanja**. Persetujuan pembayaran diputuskan lewat PIN.

Body: `{ "decision": "approve" }` atau `{ "decision": "reject", "note": "grinder-nya ganti yang lebih murah" }`

Response: `{ "status": "approved" }`. Setelah itu frontend mengirim pesan lanjutan ke agen dengan `resumeApprovalId` (lihat endpoint agen).

### `POST /api/payments/confirm`

Body:

```json
{ "approvalId": "…", "pin": "123456", "idempotencyKey": "…" }
```

Server menjalankan langkah pembayaran dalam satu transaksi (lihat SCHEMA.md).

```json
{ "checkoutId": "…", "orderIds": ["…", "…"], "balanceAfter": 3007000 }
```

- PIN salah: `401 PIN_WRONG` dengan `{ "attemptsLeft": 2 }`.
- Harga berubah sejak disetujui: `409 PRICE_CHANGED`, saldo tidak dipotong.
- Kalau dipanggil lagi dengan `idempotencyKey` yang sama, server mengembalikan hasil yang sama tanpa memotong saldo dua kali.
- **Endpoint ini tidak tersedia sebagai tool agen.** PIN tidak pernah melewati LLM.

## Pesanan

### `GET /api/orders`

```json
{ "items": [{ "id": "…", "shop": { "name": "Dapur Kopi" }, "total": 249000, "status": "dikemas", "etdDate": "2026-12-23", "createdAt": "…" }], "nextCursor": null }
```

### `GET /api/orders/:orderId`

Detail pesanan, barang, dan `timeline` pengiriman yang disimulasikan dari `createdAt` dan `etdDate`.

## Agen

### `POST /api/agent/sessions`

Body: kosong. Response: `{ "sessionId": "…" }`

### `GET /api/agent/sessions/:sessionId`

Response: `{ "messages": UIMessage[] }`, dalam format pesan AI SDK, supaya bisa langsung dipakai `useChat` sebagai `initialMessages`.

### `POST /api/agent/sessions/:sessionId/messages`

Dipanggil oleh `useChat` dari `@ai-sdk/react`.

Body:

```json
{
  "message": { "role": "user", "parts": [{ "type": "text", "text": "Saya mau buka kedai kopi kecil, modal 3 juta" }] },
  "resumeApprovalId": null
}
```

- Foto atau PDF daftar belanja dikirim sebagai part `file` di pesan yang sama (maks. 5 MB). File tidak disimpan.
- `resumeApprovalId` diisi setelah user memutuskan persetujuan daftar atau setelah pembayaran berhasil, supaya agen melanjutkan pekerjaannya.

Response berupa **stream protokol bawaan AI SDK** (`createUIMessageStreamResponse` dengan `toUIMessageStream`; `toUIMessageStreamResponse` sudah usang di AI SDK 7). Frontend tidak perlu mem-parsing sendiri:

| Part di stream | Isi | Tampilan di frontend |
| --- | --- | --- |
| `text` | Jawaban agen, dikirim bertahap | Gelembung chat |
| `tool-<nama>` | Panggilan tool beserta statusnya (berjalan, selesai, error) | Baris jejak kerja |
| `data-plan` | Daftar langkah rencana agen | Panel rencana |
| `data-approval` | `{ approvalId, kind }` | Kartu persetujuan daftar atau kartu pembayaran |

Server menyimpan pesan user dan jawaban agen ke `agent_messages` setelah stream selesai. Satu giliran agen dibatasi maksimal 15 langkah.

## Tools agen

Tools tidak dipanggil lewat HTTP. Agen memanggilnya langsung di server, dan setiap tool membungkus fungsi di `packages/core`, sama seperti endpoint di atas.

| Tool | Jenis | Kegunaan |
| --- | --- | --- |
| `search_and_rank` | Baca | Cari barang + skor, maks. 5 kandidat |
| `get_product_detail` | Baca | Spesifikasi produk |
| `find_same_product` | Baca | Semua toko yang menjual produk yang sama |
| `get_review_summary` | Baca | Sebaran bintang + kutipan ulasan yang sudah dibersihkan |
| `get_price_history` | Baca | Harga terendah 30 hari, tanda diskon palsu |
| `get_user_vouchers` | Baca | Voucher yang berlaku |
| `get_shipping_quote` | Baca | Ongkir dan estimasi tiba |
| `optimize_checkout` | Baca | Opsi susunan termurah |
| `get_cart` | Baca | Isi keranjang |
| `get_wallet_summary` | Baca | Cukup atau kurang berapa |
| `track_order` | Baca | Status pesanan |
| `parse_shopping_list` | Baca | Ubah foto atau PDF menjadi daftar barang |
| `create_shopping_list` | Tulis draf | Simpan daftar belanja |
| `update_shopping_list_item` | Tulis draf | Ganti pilihan barang |
| `request_list_approval` | Butuh persetujuan | Buat persetujuan daftar, agen berhenti menunggu |
| `update_cart` | Butuh persetujuan | Isi keranjang, hanya dengan persetujuan daftar yang sah |
| `request_checkout_approval` | Butuh persetujuan | Buat checkout tertunda + persetujuan pembayaran |

Yang **bukan tool** dan hanya bisa dipicu user dari tampilan: konfirmasi PIN, keputusan setuju atau tolak, dan endpoint demo.
