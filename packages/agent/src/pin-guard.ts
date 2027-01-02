// Deteksi pesan berisi PIN agar ditolak sebelum menyentuh model atau disimpan ke tabel chats.
export const PIN_REJECTED_MESSAGE =
  "PIN tidak boleh dikirim lewat percakapan. Demi keamanan, pesan ini tidak disimpan. Silakan periksa rincian rencana lalu masukkan PIN langsung di halaman Konfirmasi.";

const BARE_PIN = /^\s*\d{3}[\s-]?\d{3}\s*$/;
const PIN_KEYWORD = /\b(pin|passcode|sandi|kode\s*(pin|konfirmasi|bayar|rahasia|persetujuan|otp))\b/i;
const SIX_DIGIT_CANDIDATE = /(?<![\d.,]|rp\s*)\b\d{3}[\s-]?\d{3}\b(?![\d]|[.,]\d)/i;

export function containsPin(message: string): boolean {
  if (BARE_PIN.test(message)) return true;
  return PIN_KEYWORD.test(message) && SIX_DIGIT_CANDIDATE.test(message);
}
