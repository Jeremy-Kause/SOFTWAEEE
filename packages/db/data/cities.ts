// 19 kota tujuan besar di Indonesia, beserta pulau, zona waktu, dan koordinat pusat kotanya.
type Island = "Jawa" | "Sumatra" | "Bali & Nusa Tenggara" | "Kalimantan" | "Sulawesi" | "Papua";

const city = (
  id: string,
  name: string,
  code: string,
  province: string,
  island: Island,
  utcOffset: 7 | 8 | 9, // WIB, WITA, WIT
  latitude: number,
  longitude: number,
) => ({ id, name, code, province, island, utcOffset, latitude, longitude });

export const cities = [
  city("jakarta", "Jakarta", "JKT", "DKI Jakarta", "Jawa", 7, -6.1754, 106.8272),
  city("bandung", "Bandung", "BDG", "Jawa Barat", "Jawa", 7, -6.9147, 107.6098),
  city("yogyakarta", "Yogyakarta", "YOG", "DI Yogyakarta", "Jawa", 7, -7.7956, 110.3695),
  city("semarang", "Semarang", "SMG", "Jawa Tengah", "Jawa", 7, -6.9932, 110.4203),
  city("surabaya", "Surabaya", "SUB", "Jawa Timur", "Jawa", 7, -7.2575, 112.7521),
  city("malang", "Malang", "MLG", "Jawa Timur", "Jawa", 7, -7.9666, 112.6326),

  city("banda-aceh", "Banda Aceh", "BTJ", "Aceh", "Sumatra", 7, 5.5483, 95.3238),
  city("medan", "Medan", "MDN", "Sumatera Utara", "Sumatra", 7, 3.5952, 98.6722),
  city("padang", "Padang", "PDG", "Sumatera Barat", "Sumatra", 7, -0.9471, 100.4172),
  city("palembang", "Palembang", "PLM", "Sumatera Selatan", "Sumatra", 7, -2.9761, 104.7754),
  city("bandar-lampung", "Bandar Lampung", "TKG", "Lampung", "Sumatra", 7, -5.4292, 105.261),

  city("denpasar", "Denpasar", "DPS", "Bali", "Bali & Nusa Tenggara", 8, -8.6705, 115.2126),
  city("lombok", "Lombok", "LOP", "Nusa Tenggara Barat", "Bali & Nusa Tenggara", 8, -8.5833, 116.1167),
  city("labuan-bajo", "Labuan Bajo", "LBJ", "Nusa Tenggara Timur", "Bali & Nusa Tenggara", 8, -8.4964, 119.8877),
  city("kupang", "Kupang", "KOE", "Nusa Tenggara Timur", "Bali & Nusa Tenggara", 8, -10.1772, 123.607),

  city("pontianak", "Pontianak", "PNK", "Kalimantan Barat", "Kalimantan", 7, -0.0263, 109.3425),
  city("balikpapan", "Balikpapan", "BPN", "Kalimantan Timur", "Kalimantan", 8, -1.2379, 116.8529),

  city("makassar", "Makassar", "UPG", "Sulawesi Selatan", "Sulawesi", 8, -5.1477, 119.4327),

  city("jayapura", "Jayapura", "DJJ", "Papua", "Papua", 9, -2.5337, 140.7181),
];
