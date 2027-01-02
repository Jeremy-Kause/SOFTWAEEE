// Ubah parameter alamat tanpa memuat ulang, supaya percakapan dan draf yang terbuka tetap ada setelah halaman dimuat ulang.
export function setUrlParams(values: Record<string, string | null>): void {
  const url = new URL(window.location.href);
  for (const [key, value] of Object.entries(values)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  window.history.replaceState(null, "", url);
}
