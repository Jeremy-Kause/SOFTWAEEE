// Titipkan kalimat dari landing page ke halaman Asisten AI, juga kalau pengguna harus masuk dulu.
// Lewat penyimpanan browser, bukan alamat halaman, karena kalimatnya bisa memuat data pribadi.
const KEY = "tw-request";

export function saveTripRequest(text: string): void {
  try {
    sessionStorage.setItem(KEY, text);
  } catch {
    // Penyimpanan ditolak browser: pengguna tinggal menulis lagi di halaman Asisten AI
  }
}

// Diambil sekali saja, supaya tidak terkirim lagi saat halaman dimuat ulang
export function takeTripRequest(): string {
  try {
    const text = sessionStorage.getItem(KEY) ?? "";
    sessionStorage.removeItem(KEY);
    return text.trim();
  } catch {
    return "";
  }
}
