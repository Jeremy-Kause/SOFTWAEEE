// Aset peta Pulau Jawa gelap asli (Esri Dark Gray) dan koordinat proyeksi Web Mercator 6 kota.
export const ARTWORK = {
  earthrise: "/images/earthrise-backdrop.jpg",
  javaMap: "/images/java-basemap-dark.png",
};

export interface HubMeta {
  id: string;
  code: string;
  name: string;
  station: string;
  // Koordinat terproyeksi tepat pada kanvas 1000 x 402 dari peta Esri z=8
  x: number;
  y: number;
}

export const JAVA_HUBS: Record<string, HubMeta> = {
  jakarta: { id: "jakarta", code: "JKT", name: "Jakarta", station: "Stasiun Pasar Senen", x: 155.9, y: 109.8 },
  bandung: { id: "bandung", code: "BDG", name: "Bandung", station: "Stasiun Bandung", x: 239.3, y: 186.8 },
  semarang: { id: "semarang", code: "SMG", name: "Semarang", station: "Stasiun Semarang Tawang", x: 541.1, y: 192.1 },
  yogyakarta: { id: "yogyakarta", code: "YOG", name: "Yogyakarta", station: "Stasiun Lempuyangan", x: 535.6, y: 282.3 },
  surabaya: { id: "surabaya", code: "SUB", name: "Surabaya", station: "Stasiun Surabaya Gubeng", x: 792.3, y: 223.7 },
  malang: { id: "malang", code: "MLG", name: "Malang", station: "Stasiun Malang", x: 779.4, y: 300.9 },
};

export function getHubMeta(cityNameOrId: string): HubMeta {
  const key = cityNameOrId.trim().toLowerCase();
  return JAVA_HUBS[key] ?? JAVA_HUBS.yogyakarta;
}
