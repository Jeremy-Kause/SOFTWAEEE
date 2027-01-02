// Pengujian isian penumpang: nama dari keluarga akun demo, usia anak mengikuti rencana, dan pesan kesalahannya.
import { describe, expect, it } from "vitest";
import { defaultPassengers, passengerErrors } from "@/lib/passengers";

const family = [
  { fullName: "Rina Wulandari", age: 34 },
  { fullName: "Budi Santoso", age: 36 },
  { fullName: "Dimas Santoso", age: 8 },
  { fullName: "Sari Santoso", age: 5 },
];

describe("defaultPassengers", () => {
  it("memasangkan anak menurut usianya, walaupun urutannya berbeda", () => {
    expect(defaultPassengers({ adults: 2, childAges: [5, 8] }, family)).toEqual([
      { fullName: "Rina Wulandari", age: "34", isChild: false },
      { fullName: "Budi Santoso", age: "36", isChild: false },
      { fullName: "Sari Santoso", age: "5", isChild: true },
      { fullName: "Dimas Santoso", age: "8", isChild: true },
    ]);
  });

  it("mengosongkan orang yang tidak ada di keluarga, dan tidak memakai satu anak dua kali", () => {
    expect(defaultPassengers({ adults: 3, childAges: [8, 8] }, family).map(({ fullName }) => fullName)).toEqual([
      "Rina Wulandari",
      "Budi Santoso",
      "",
      "Dimas Santoso",
      "",
    ]);
  });
});

describe("passengerErrors", () => {
  it("meminta nama semua orang dan usia dewasa yang masuk akal", () => {
    const errors = passengerErrors([
      { fullName: "Rina", age: "34", isChild: false },
      { fullName: "  ", age: "36", isChild: false },
      { fullName: "Budi", age: "17", isChild: false },
      { fullName: "Tono", age: "", isChild: false },
      { fullName: "Dimas", age: "8", isChild: true },
    ]);

    expect(errors).toEqual([null, "Isi nama penumpang.", "Usia dewasa minimal 18 tahun.", "Usia dewasa minimal 18 tahun.", null]);
  });
});
