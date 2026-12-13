# Skema database BUYWAEE

Database: Postgres, diakses lewat Prisma. Lokal dijalankan dengan Docker, demo memakai Supabase. Semua data bersifat sintetis.

Skema ini berisi **20 tabel aplikasi** ditambah **4 tabel login** (Better Auth). Jumlahnya lebih sedikit dari 32 tabel di rancangan teknis awal, karena tabel yang tidak dibutuhkan demo dan penilaian lomba sudah dibuang (daftarnya ada di bagian paling bawah). Yang sudah ada di `packages/db/prisma/schema.prisma` baru tabel login.

## Aturan umum

- **Uang** selalu `Int` dalam rupiah bulat. Tidak ada desimal.
- **ID data master** berupa teks yang mudah dibaca dengan awalan: `cty_`, `cat_`, `prd_`, `shp_`, `lst_`, `cur_`, `vch_`. ID ini mudah dikenali di log dan di hasil tool agen.
- **ID data transaksi** berupa UUID.
- **Persentase** berupa pecahan 0–1, misalnya `onTimeRate = 0.97`.
- **Waktu "sekarang"** di logika aplikasi diambil dari `DEMO_NOW` (lewat `packages/core/src/clock.ts`), bukan dari jam server, supaya demo selalu menghasilkan angka yang sama. **Kecuali** kedaluwarsa persetujuan, kunci PIN, dan sesi login, yang wajib memakai jam server; dengan waktu tetap, persetujuan tidak akan pernah kedaluwarsa.
- **Relasi Prisma hanya ditulis kalau dipakai untuk join.** Kolom ID lain cukup disimpan sebagai teks biasa.

## Daftar tabel

| Tabel | Isi | Diisi oleh |
| --- | --- | --- |
| `cities` | Kota asal toko dan tujuan kirim | Seed |
| `categories` | Pohon kategori | Seed |
| `products` | Produk: spesifikasi, berat, ukuran paket | Seed |
| `shops` | Toko fiktif dan metrik kesehatannya | Seed |
| `listings` | Produk yang dijual satu toko: harga, promo, stok, rating | Seed (stok berkurang saat bayar) |
| `price_history` | Harga harian 30 hari, untuk mendeteksi diskon palsu | Seed |
| `reviews` | Ulasan per listing | Seed |
| `courier_services` | Layanan kurir fiktif | Seed |
| `shipping_rates` | Tarif per kg antar kota per kurir | Seed |
| `vouchers` | Voucher platform, ongkir, dan toko | Seed |
| `profiles` | Akun demo: alamat, saldo, hash PIN | Seed |
| `user`, `session`, `account`, `verification` | Login: akun, sesi, dan hash password (Better Auth) | Better Auth, seed |
| `cart_items` | Isi keranjang | Aplikasi |
| `agent_sessions` | Satu percakapan dengan agen | Aplikasi |
| `agent_messages` | Pesan dan panggilan tool (jejak kerja) | Aplikasi |
| `shopping_lists` | Daftar belanja buatan agen | Aplikasi |
| `shopping_list_items` | Barang di daftar belanja | Aplikasi |
| `approvals` | Persetujuan daftar dan pembayaran | Aplikasi |
| `checkouts` | Satu kali bayar (bisa berisi beberapa toko) | Aplikasi |
| `orders` | Pesanan per toko | Aplikasi |
| `order_items` | Barang di pesanan | Aplikasi |

Data produk **tidak punya CRUD**. Saat aplikasi berjalan, data master hanya berubah dalam dua cara: stok berkurang ketika pesanan dibayar, dan endpoint demo menjalankan skenario yang sudah ditulis sebelumnya.

## `schema.prisma`

Prisma 7 membaca URL database dari `packages/db/prisma.config.ts`, bukan dari file ini. Empat model login ada di `packages/db/prisma/schema.prisma` dan tidak diulang di sini.

```prisma
generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"
}

// ================= Data master (seed, tanpa CRUD) =================

model City {
  id   String @id // "cty_yogyakarta"
  name String

  @@map("cities")
}

model Category {
  id       String     @id // "cat_blender"
  parentId String?
  name     String
  slug     String     @unique
  parent   Category?  @relation("tree", fields: [parentId], references: [id])
  children Category[] @relation("tree")
  products Product[]

  @@map("categories")
}

model Product {
  id          String    @id // "prd_blendix_bx150"
  categoryId  String
  brand       String // merek fiktif
  name        String
  description String
  specs       Json      @default("{}") // {"kapasitas_liter": 1.5, "daya_watt": 350}
  searchTerms String[] // sinonim untuk pencarian: ["blender buah", "juicer"]
  weightGram  Int // berat paket
  lengthCm    Int
  widthCm     Int
  heightCm    Int
  imageUrl    String
  category    Category  @relation(fields: [categoryId], references: [id])
  listings    Listing[]

  @@index([categoryId])
  @@map("products")
}

model Shop {
  id          String    @id // "shp_dapurkopi"
  name        String
  cityId      String
  tier        ShopTier
  ratingAvg   Float
  ratingCount Int
  onTimeRate  Float // 0–1, dipakai di skor kesehatan toko
  listings    Listing[]
  orders      Order[]

  @@map("shops")
}

enum ShopTier {
  official
  star
  regular
}

model Listing {
  id          String     @id // "lst_dapurkopi_bx150"
  shopId      String
  productId   String
  title       String // judul gaya toko, boleh berlebihan
  price       Int // harga normal (harga coret saat promo)
  salePrice   Int? // harga promo, harus < price
  stock       Int
  soldCount   Int        @default(0)
  ratingAvg   Float?
  ratingCount Int        @default(0)
  shop        Shop       @relation(fields: [shopId], references: [id])
  product     Product    @relation(fields: [productId], references: [id])
  cartItems   CartItem[]

  @@unique([shopId, productId])
  @@index([productId])
  @@map("listings")
}

model PriceHistory {
  listingId String
  date      DateTime @db.Date
  price     Int // harga efektif hari itu

  @@id([listingId, date])
  @@map("price_history")
}

model Review {
  id            String   @id
  listingId     String
  rating        Int // 1–5
  body          String // bisa berisi jebakan prompt injection
  reviewerAlias String // "R***a"
  createdAt     DateTime

  @@index([listingId])
  @@map("reviews")
}

model CourierService {
  id   String @id // "cur_kilat_reg"
  name String // "Kilat Reguler"

  @@map("courier_services")
}

model ShippingRate {
  originCityId String
  destCityId   String
  courierId    String
  pricePerKg   Int
  etdMinDays   Int
  etdMaxDays   Int

  @@id([originCityId, destCityId, courierId])
  @@map("shipping_rates")
}

model Voucher {
  id            String       @id // "vch_hemat10"
  code          String       @unique // "HEMAT10"
  title         String
  slot          VoucherSlot
  shopId        String? // wajib diisi untuk slot seller
  discountType  DiscountType
  discountValue Int // persen (1–100) atau rupiah
  maxDiscount   Int?
  minSpend      Int          @default(0)
  startAt       DateTime
  endAt         DateTime

  @@map("vouchers")
}

enum VoucherSlot {
  platform
  shipping
  seller
}

enum DiscountType {
  percent
  fixed
}

// ================= Akun (seed) =================

model Profile {
  id             String    @id @db.Uuid // sama dengan user.id (Better Auth)
  fullName       String
  phone          String
  cityId         String // kota tujuan kirim
  address        String // satu alamat per akun demo
  balance        Int // saldo dompet
  pinHash        String // bcrypt, PIN asli tidak pernah disimpan
  pinFailedCount Int       @default(0)
  pinLockedUntil DateTime?

  @@map("profiles")
}

// ================= Transaksi (dibuat aplikasi) =================

model CartItem {
  id        String   @id @default(uuid()) @db.Uuid
  userId    String   @db.Uuid
  listingId String
  qty       Int
  addedBy   Actor    @default(user)
  createdAt DateTime @default(now())
  listing   Listing  @relation(fields: [listingId], references: [id])

  @@unique([userId, listingId])
  @@map("cart_items")
}

enum Actor {
  user
  agent
}

model AgentSession {
  id        String         @id @default(uuid()) @db.Uuid
  userId    String         @db.Uuid
  title     String?
  createdAt DateTime       @default(now())
  messages  AgentMessage[]

  @@map("agent_sessions")
}

model AgentMessage {
  id        String       @id @default(uuid()) @db.Uuid
  sessionId String       @db.Uuid
  seq       Int
  role      String // "user" | "assistant"
  parts     Json // UIMessage.parts dari AI SDK: teks, panggilan tool, hasil tool
  createdAt DateTime     @default(now())
  session   AgentSession @relation(fields: [sessionId], references: [id], onDelete: Cascade)

  @@unique([sessionId, seq])
  @@map("agent_messages")
}

model ShoppingList {
  id        String             @id @default(uuid()) @db.Uuid
  sessionId String             @db.Uuid
  userId    String             @db.Uuid
  goal      String // "buka kedai kopi kecil"
  budget    Int?
  status    ListStatus         @default(draft)
  createdAt DateTime           @default(now())
  items     ShoppingListItem[]

  @@map("shopping_lists")
}

enum ListStatus {
  draft
  awaiting_approval
  approved
  rejected
}

model ShoppingListItem {
  id          String       @id @default(uuid()) @db.Uuid
  listId      String       @db.Uuid
  name        String // "grinder kopi"
  qty         Int
  constraints Json         @default("{}") // {"kapasitas_gram": {"min": 250}}
  listingId   String? // pilihan agen
  reason      String? // alasan singkat untuk kartu persetujuan
  status      ItemStatus   @default(pending)
  list        ShoppingList @relation(fields: [listId], references: [id], onDelete: Cascade)

  @@map("shopping_list_items")
}

enum ItemStatus {
  pending
  found
  not_found
}

model Approval {
  id          String         @id @default(uuid()) @db.Uuid
  userId      String         @db.Uuid
  sessionId   String?        @db.Uuid // null kalau dari checkout manual
  kind        ApprovalKind
  payload     Json // salinan lengkap yang disetujui
  payloadHash String // sha256 dari payload
  status      ApprovalStatus @default(pending)
  expiresAt   DateTime // dibuat + 5 menit
  usedAt      DateTime?
  createdAt   DateTime       @default(now())

  @@index([userId, status])
  @@map("approvals")
}

enum ApprovalKind {
  list
  payment
}

enum ApprovalStatus {
  pending
  approved
  rejected
  expired
  used
}

model Checkout {
  id                String         @id @default(uuid()) @db.Uuid
  userId            String         @db.Uuid
  approvalId        String         @unique @db.Uuid
  status            CheckoutStatus @default(pending_payment)
  itemsSubtotal     Int
  shippingTotal     Int
  discountTotal     Int            @default(0)
  grandTotal        Int
  platformVoucherId String?
  shippingVoucherId String?
  idempotencyKey    String         @unique
  createdAt         DateTime       @default(now())
  paidAt            DateTime?
  orders            Order[]

  @@map("checkouts")
}

enum CheckoutStatus {
  pending_payment
  paid
  failed
}

model Order {
  id              String      @id @default(uuid()) @db.Uuid
  checkoutId      String      @db.Uuid
  shopId          String
  courierId       String
  itemsSubtotal   Int
  shippingCost    Int
  discount        Int         @default(0) // potongan voucher toko + bagian potongan ongkir
  total           Int
  sellerVoucherId String?
  status          OrderStatus @default(dikemas)
  etdDate         DateTime    @db.Date
  createdAt       DateTime    @default(now())
  checkout        Checkout    @relation(fields: [checkoutId], references: [id])
  shop            Shop        @relation(fields: [shopId], references: [id])
  items           OrderItem[]

  @@map("orders")
}

enum OrderStatus {
  dikemas
  dikirim
  selesai
}

model OrderItem {
  id          String @id @default(uuid()) @db.Uuid
  orderId     String @db.Uuid
  listingId   String
  productName String // salinan saat bayar
  unitPrice   Int
  qty         Int
  order       Order  @relation(fields: [orderId], references: [id], onDelete: Cascade)

  @@map("order_items")
}
```

## Hal yang tidak bisa dijaga Prisma

Aturan berikut dicek di kode (`packages/core` atau validasi Zod), atau lewat migrasi SQL kalau tim mau:

- `salePrice < price`, `stock >= 0`, `qty > 0`, `balance >= 0`, dan `rating` antara 1–5.
- Produk hanya boleh berada di kategori paling bawah. Ini dicek oleh tes validasi data.
- Voucher dengan `slot = seller` wajib punya `shopId`.

## Rumus yang memakai tabel ini

- **Ongkir:** berat ditagih = nilai terbesar antara total berat asli dan (P × L × T) / 6000, dibulatkan ke atas per kg, minimal 1 kg, lalu dikali `pricePerKg`.
- **Diskon palsu:** harga promo dibandingkan dengan harga terendah di `price_history` selama 30 hari.

## Pembayaran

**Sebelum transaksi, cek PIN.** Tolak kalau `pinLockedUntil` masih berlaku. Cek PIN dengan bcrypt. Kalau salah, naikkan `pinFailedCount` (dan isi `pinLockedUntil` setelah 3 kali) di luar transaksi pembayaran, supaya hitungannya tidak ikut dibatalkan.

**Lalu satu `prisma.$transaction`.** Kalau satu langkah gagal, semuanya dibatalkan:

1. Tandai `approvals` jenis `payment` sebagai `used` dengan update bersyarat: milik user ini, `status = pending`, belum kedaluwarsa. Kalau tidak ada baris yang berubah, berhenti. Langkah ini yang mencegah pembayaran ganda. Pastikan hash payload-nya cocok.
2. Cocokkan harga sekarang dengan yang disetujui. Kalau beda, batalkan dengan `PRICE_CHANGED`.
3. Kurangi `profiles.balance` dengan syarat saldonya cukup.
4. Kurangi stok: `update listings set stock = stock - qty where id = ? and stock >= qty`. Kalau tidak ada baris yang berubah, stok habis dan pembayaran dibatalkan.
5. Buat `orders` dan `order_items`, lalu hapus barang yang dibayar dari `cart_items`.
6. Tandai `checkouts` sebagai `paid`.

`idempotencyKey` yang unik di `checkouts` mencegah checkout ganda.

## Yang sengaja tidak dibuat

Dibanding rancangan teknis, tabel atau fitur berikut dibuang karena tidak dibutuhkan untuk demo:

| Dibuang | Gantinya |
| --- | --- |
| `product_variants` | Satu listing = satu produk di satu toko. Varian warna atau ukuran dibuat sebagai produk terpisah kalau memang perlu |
| `offers` | Harga dan stok langsung di `listings` |
| `brands`, `product_images` | Kolom `brand` dan `imageUrl` di `products` |
| `creators`, `user_vouchers` | Semua voucher aktif berlaku untuk semua akun demo, tanpa klaim |
| `addresses`, `wallets` | Satu alamat, saldo, dan PIN langsung di `profiles` |
| `wallet_transactions` | Riwayat bayar dibaca dari `checkouts` |
| `shop_courier_services` | Semua toko melayani semua kurir |
| `order_events` | Riwayat pengiriman disimulasikan dari `createdAt` dan `etdDate` |
| `uploaded_files` | Foto atau PDF daftar belanja dikirim langsung bersama pesan ke agen, tanpa disimpan |

Kalau salah satunya nanti benar-benar dibutuhkan, tabelnya bisa ditambahkan lewat migrasi baru tanpa mengubah tabel yang sudah ada.
