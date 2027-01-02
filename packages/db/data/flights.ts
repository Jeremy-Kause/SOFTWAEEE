// Rute pesawat langsung antar 18 kota dan maskapainya, menurut halaman bandara di Wikipedia (Januari 2027).
// Nomor penerbangan, jam, dan harga adalah contoh: dihitung generator dari jarak kedua bandara.

// priceFactor: perbandingan terhadap tarif dasar. ATR lebih lambat daripada jet.
export const airlines = {
  GA: { name: "Garuda Indonesia", priceFactor: 1.55, baggageKg: 20, isAtr: false },
  ID: { name: "Batik Air", priceFactor: 1.15, baggageKg: 20, isAtr: false },
  QG: { name: "Citilink", priceFactor: 1, baggageKg: 20, isAtr: false },
  JT: { name: "Lion Air", priceFactor: 0.9, baggageKg: 20, isAtr: false },
  IU: { name: "Super Air Jet", priceFactor: 0.92, baggageKg: 20, isAtr: false },
  QZ: { name: "Indonesia AirAsia", priceFactor: 0.88, baggageKg: 15, isAtr: false },
  SJ: { name: "Sriwijaya Air", priceFactor: 0.97, baggageKg: 20, isAtr: false },
  IW: { name: "Wings Air", priceFactor: 1.1, baggageKg: 10, isAtr: true },
} as const;

type Airline = keyof typeof airlines;

// [bandara, bandara, maskapai]. Satu penerbangan pulang pergi per maskapai per hari.
// Jakarta–Yogyakarta sengaja tidak ada: rute demo memakai jadwal di demo-routes.ts.
export const flights: [string, string, Airline[]][] = [
  ["CGK", "DPS", ["GA", "QG", "JT", "QZ"]],
  ["CGK", "SUB", ["GA", "QG", "JT"]],
  ["CGK", "UPG", ["GA", "QG", "JT", "ID"]],
  ["CGK", "KNO", ["GA", "QG", "JT"]],
  ["CGK", "PDG", ["GA", "QG", "IU"]],
  ["CGK", "BPN", ["GA", "QG", "IU"]],
  ["CGK", "LOP", ["GA", "QG", "IU"]],
  ["CGK", "LBJ", ["GA", "QG", "QZ"]],
  ["CGK", "BTJ", ["GA", "IU"]],
  ["CGK", "PLM", ["GA", "QG"]],
  ["CGK", "TKG", ["GA", "QG"]],
  ["CGK", "PNK", ["GA", "QG"]],
  ["CGK", "SRG", ["GA", "QG"]],
  ["CGK", "MLG", ["QG", "ID"]],
  ["CGK", "DJJ", ["GA", "ID"]],

  ["SUB", "DPS", ["QG", "JT"]],
  ["SUB", "UPG", ["JT", "QG"]],
  ["SUB", "BPN", ["QG", "JT"]],
  ["SUB", "LOP", ["QG", "JT"]],
  ["SUB", "PNK", ["QG"]],
  ["SUB", "KNO", ["JT"]],
  ["SUB", "PLM", ["JT"]],
  ["SUB", "LBJ", ["IU"]],
  ["SUB", "BDO", ["QG"]],
  ["SUB", "SRG", ["IW"]],

  ["DPS", "LBJ", ["ID", "QZ"]],
  ["DPS", "UPG", ["JT", "QG"]],
  ["DPS", "BDO", ["QG", "IU"]],
  ["DPS", "YIA", ["GA", "IU"]],
  ["DPS", "LOP", ["IW"]],
  ["DPS", "BPN", ["JT"]],
  ["DPS", "KNO", ["IU"]],
  ["DPS", "PNK", ["IU"]],
  ["DPS", "SRG", ["IU"]],

  ["UPG", "BPN", ["JT", "QG"]],
  ["UPG", "DJJ", ["JT", "SJ"]],
  ["UPG", "YIA", ["QG", "JT"]],
  ["UPG", "LBJ", ["IW"]],
  ["UPG", "LOP", ["JT"]],
  ["UPG", "PNK", ["JT"]],
  ["UPG", "SRG", ["JT"]],
  ["UPG", "BDO", ["IU"]],

  ["KNO", "BTJ", ["IU"]],
  ["KNO", "PDG", ["IU"]],
  ["KNO", "PLM", ["IU"]],
  ["KNO", "PNK", ["JT"]],
  ["KNO", "BDO", ["QG"]],
  ["KNO", "YIA", ["JT"]],

  ["BPN", "YIA", ["QG", "JT"]],
  ["BPN", "PNK", ["ID"]],
  ["BPN", "SRG", ["JT"]],
  ["BPN", "LOP", ["IU"]],
  ["BPN", "BDO", ["QG"]],
  ["YIA", "PLM", ["QG"]],
  ["LBJ", "LOP", ["IW"]],
];
