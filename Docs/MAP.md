# Peta kode

Dibuat oleh `npm run map`, jangan diedit dengan tangan. Cari di sini sebelum menambah komponen, hook, atau fungsi ([RULE.md](../RULE.md) bagian 4).

- **Isi:** nama yang diekspor file itu.
- **Kegunaan:** baris pertama komentar di tingkat atas file.

## apps/web/app

| File | Isi | Kegunaan |
|---|---|---|
| `api/auth/[...all]/route.ts` | `GET`, `POST` | – |
| `api/health/route.ts` | `GET` | – |
| `layout.tsx` | `metadata`, `RootLayout` | – |
| `page.tsx` | `Home` | – |

## apps/web/lib

| File | Isi | Kegunaan |
|---|---|---|
| `auth.ts` | `auth` | – |

## packages/agent/src

| File | Isi | Kegunaan |
|---|---|---|
| `llm/gemini.ts` | `createGemini` | – |
| `tools/current-time.ts` | `getCurrentTime`, `currentTimeTool` | Tool contoh untuk menguji function calling. Hapus setelah tool pertama dari core masuk. |

## packages/contracts/src

| File | Isi | Kegunaan |
|---|---|---|
| `index.ts` | `apiSuccessSchema`, `errorStatus`, `ErrorCode`, `errorCodeSchema`, `apiErrorSchema`, `ApiError`, `healthSchema`, `Health` | Semua endpoint menjawab { status, message, data } (Docs/API.md). |
| `tools.ts` | `findLocation`, `getAreaRecommendations`, `searchRoutes`, `getRouteDetail`, `searchHotels`, `getHotelDetail`, `searchAttractions`, `getAttractionDetail`, `listTravelers`, `getWalletSummary`, `saveTripBrief`, `buildBundles`, `getPlan`, `modifyBundle`, `setPlanPassengers`, `requestPlanApproval`, `holdPlan`, `requestPayment`, `getBooking`, `toolInputSchemas` | Masukan 19 tool agen. Endpoint yang setara memakai skema yang sama untuk query atau body-nya. |

## packages/core/src

| File | Isi | Kegunaan |
|---|---|---|
| `index.ts` | – | Logika murni (pencarian, harga, aturan kelayakan, penyusun bundle, rencana, pembayaran). |

## packages/db/src

| File | Isi | Kegunaan |
|---|---|---|
| `index.ts` | `db` | Satu instance saja, supaya hot reload Next.js tidak terus membuka koneksi baru. |
