// Rute pesawat langsung antar 19 kota dan maskapainya, menurut halaman bandara di Wikipedia (Januari 2027).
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
  IP: { name: "Pelita Air", priceFactor: 1.05, baggageKg: 20, isAtr: false },
  "8B": { name: "TransNusa", priceFactor: 0.94, baggageKg: 20, isAtr: false },
  IN: { name: "NAM Air", priceFactor: 0.96, baggageKg: 20, isAtr: false },
} as const;

type Airline = keyof typeof airlines;

// [bandara, bandara, maskapai]. Satu penerbangan pulang pergi per maskapai per hari.
// Jakarta–Yogyakarta sengaja tidak ada: rute demo memakai jadwal di demo-routes.ts.
export const flights: [string, string, Airline[]][] = [
  ["CGK", "DPS", ["GA", "QG", "JT", "QZ", "IP", "8B"]],
  ["CGK", "SUB", ["GA", "QG", "JT", "IP", "8B"]],
  ["CGK", "UPG", ["GA", "QG", "JT", "ID", "IP"]],
  ["CGK", "KNO", ["GA", "QG", "JT", "IP"]],
  ["CGK", "PDG", ["GA", "QG", "IU", "IP"]],
  ["CGK", "BPN", ["GA", "QG", "IU", "IP"]],
  ["CGK", "LOP", ["GA", "QG", "IU", "IP", "8B"]],
  ["CGK", "LBJ", ["GA", "QG", "QZ"]],
  ["CGK", "BTJ", ["GA", "IU", "IP"]],
  ["CGK", "PLM", ["GA", "QG", "IP"]],
  ["CGK", "TKG", ["GA", "QG", "IN"]],
  ["CGK", "PNK", ["GA", "QG", "IP", "IN"]],
  ["CGK", "SRG", ["GA", "QG"]],
  ["CGK", "MLG", ["QG", "ID"]],
  ["CGK", "DJJ", ["GA", "ID"]],

  ["SUB", "DPS", ["QG", "JT", "8B"]],
  ["SUB", "UPG", ["JT", "QG", "IN"]],
  ["SUB", "BPN", ["QG", "JT", "IP"]],
  ["SUB", "LOP", ["QG", "JT"]],
  ["SUB", "PNK", ["QG"]],
  ["SUB", "KNO", ["JT"]],
  ["SUB", "PLM", ["JT"]],
  ["SUB", "LBJ", ["IU"]],
  ["SUB", "BDO", ["QG"]],
  ["SUB", "SRG", ["IW"]],

  ["DPS", "LBJ", ["ID", "QZ", "IN"]],
  ["DPS", "UPG", ["JT", "QG"]],
  ["DPS", "BDO", ["QG", "IU"]],
  ["DPS", "YIA", ["GA", "IU"]],
  ["DPS", "LOP", ["IW", "8B"]],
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

  ["BPN", "YIA", ["QG", "JT", "IP"]],
  ["BPN", "PNK", ["ID"]],
  ["BPN", "SRG", ["JT"]],
  ["BPN", "LOP", ["IU"]],
  ["BPN", "BDO", ["QG"]],
  ["YIA", "PLM", ["QG"]],
  ["LBJ", "LOP", ["IW"]],

  // Rute baru ditambah di akhir supaya nomor dan jam penerbangan lama tidak bergeser.
  ["CGK", "KOE", ["GA", "ID", "QG", "IU"]],
  ["SUB", "KOE", ["JT", "QG"]],
  ["DPS", "KOE", ["ID", "IU"]],
  ["UPG", "KOE", ["JT"]],
  ["LBJ", "KOE", ["IW", "8B"]],
];
