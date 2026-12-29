# Test

Semua test ada di folder ini, dipisah menurut bagian yang diuji. Runner-nya Vitest.

| Folder | Yang diuji | Pemilik |
|---|---|---|
| `tests/api/` | Kontrak endpoint: status HTTP dan bentuk jawaban | Backend 1 |
| `tests/contracts/` | Skema Zod di `packages/contracts` | Backend 1 |
| `tests/core/<modul>/` | Hitungan dan aturan bisnis | Backend 1 atau 2, sesuai modulnya |
| `tests/db/` | Generator data dan seed | Backend 1 atau 2 |
| `tests/agent/` | Tool dan loop agen, dengan model tiruan | LLM |
| `tests/web/` | Hook dan fungsi bantu web | Frontend |
| `tests/repo/` | Peta kode (`Docs/MAP.md`) | Semua |
| `tests/helpers/` | Bukan test: database tiruan dan contoh permintaan yang dipakai beberapa folder | Backend 1 |

Folder yang belum ada dibuat saat test pertamanya ditulis.

## Menjalankan

| Perintah | Fungsi |
|---|---|
| `npm test` | Semua test |
| `npm test -- tests/api` | Satu folder atau satu file |
| `npx vitest tests/core` | Jalan ulang otomatis setiap file disimpan |
| `npm run check` | Lint, cek tipe, dan semua test; sama dengan cek sebelum commit |

## Format

Mulai dari [templates/](../templates/README.md).

```ts
import { planTotal } from "@buywaee/core";
import { describe, expect, it } from "vitest";

describe("planTotal", () => {
  it("menjumlahkan harga semua pesanan", () => {
    const items = [
      { price: 1_400_000, status: "ACTIVE" },
      { price: 1_500_000, status: "ACTIVE" },
    ];

    const total = planTotal(items);

    expect(total).toBe(2_900_000);
  });
});
```

- **Satu file untuk satu unit**, dinamai menurut kode atau endpoint yang diuji: `tests/core/pricing/totals.test.ts`, `tests/api/health.test.ts`.
- **`describe`** berisi nama unit. **`it`** berisi hasil yang diharapkan, dalam kalimat bahasa Indonesia.
- **Isi test berurutan:** siapkan, jalankan, periksa.
- **Nilai yang diharapkan ditulis langsung**, tidak dihitung ulang dengan rumus yang sama.
- **Yang diuji:** kasus biasa, batas (misalnya kursi terakhir atau jam tiba tepat di batas check-in), dan kegagalan.
- **Import** lewat nama paket (`@buywaee/core`), atau `@/` untuk `apps/web`.
- **Database, Gemini, dan jaringan diganti tiruan**, dengan `vi.mock` atau `MockLanguageModelV4`.

## Test kontrak API

Setiap endpoint punya satu file di `tests/api/`, kecuali `/api/auth/*` milik Better Auth. Contohnya [api/health.test.ts](./api/health.test.ts). Minimal dua kasus:

1. **Berhasil:** status HTTP benar dan jawabannya lolos `apiSuccessSchema(...)`.
2. **Gagal:** status HTTP dan `code` benar, dan jawabannya lolos `apiErrorSchema`.

Kalau bentuk jawaban berubah, ubah skema di `packages/contracts`, `Docs/API.md`, dan test-nya bersamaan, lalu jalankan `npm run openapi`.

`tests/contracts/` menjaga kontraknya tetap cocok: contoh JSON di `API.md` harus lolos skema Zod (termasuk tidak ada kolom lebih), daftar endpoint dan kode error harus sama, dan `Docs/openapi.yml` harus sesuai skema.

## Di luar folder ini

- Evaluasi agen dengan Gemini sungguhan ada di `packages/evals`, karena memakai kuota.
- Contoh stream di `Docs/chat-stream/` dibuat oleh `tests/agent/stream-agent.test.ts`. Kalau bentuknya sengaja diubah, jalankan `npm test -- tests/agent -u`, lalu beri tahu Frontend.
- Test komponen React perlu dependency tambahan (misalnya jsdom), jadi tanya tim dulu.
