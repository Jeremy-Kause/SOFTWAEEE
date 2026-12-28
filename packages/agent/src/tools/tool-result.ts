// Ubah error tool menjadi data { error }, supaya agen bisa menjelaskannya dan isinya tidak bocor ke browser.
import { AppError } from "@buywaee/core";

export async function toToolResult<T>(run: () => Promise<T>) {
  try {
    return await run();
  } catch (error) {
    if (error instanceof AppError) return { error: { ...error.details, code: error.code, message: error.message } };
    console.error(error);
    return { error: { code: "INTERNAL_ERROR", message: "Terjadi kesalahan di server" } };
  }
}

// Kandidat yang dikirim ke model per pencarian (ARCHITECTURE.md bagian 3). core sudah mengurutkannya dari termurah.
export const MAX_CANDIDATES = 5;
