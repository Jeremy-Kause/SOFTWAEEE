// Alamat tujuan setelah masuk. Hanya halaman di aplikasi ini, supaya tautan dari luar tidak bisa mengalihkan pengguna.
export function safePath(path: string | null): string {
  const isOwnPage = path !== null && /^\/(?![/\\])/.test(path) && !path.startsWith("/login");
  return isOwnPage ? path : "/";
}
