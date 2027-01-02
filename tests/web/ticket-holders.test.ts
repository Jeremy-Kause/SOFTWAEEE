// Pengujian pembagian tiket: satu per orang yang membayar, hotel satu untuk semua tamu.
import { describe, expect, it } from "vitest";
import { ticketHolders } from "@/lib/ticket-holders";

const rina = { fullName: "Rina", age: 34 };
const budi = { fullName: "Budi", age: 36 };
const dimas = { fullName: "Dimas", age: 8 };
const bayi = { fullName: "Lala", age: 2 };

describe("ticketHolders", () => {
  it("memberi satu tiket transportasi dan wisata untuk tiap orang", () => {
    const perPerson = [[rina], [budi], [dimas]];

    expect(ticketHolders("TRANSPORT", [rina, budi, dimas])).toEqual(perPerson);
    expect(ticketHolders("ATTRACTION", [rina, budi, dimas])).toEqual(perPerson);
  });

  it("menggabungkan semua tamu di satu tiket hotel", () => {
    expect(ticketHolders("HOTEL", [rina, budi, bayi])).toEqual([[rina, budi, bayi]]);
  });

  it("menaruh anak di bawah 3 tahun di tiket orang dewasa, karena tidak punya kursi sendiri", () => {
    expect(ticketHolders("TRANSPORT", [dimas, rina, bayi])).toEqual([[dimas], [rina, bayi]]);
  });

  it("tetap memberi satu kartu untuk draf yang belum punya penumpang", () => {
    expect(ticketHolders("TRANSPORT", [])).toEqual([[]]);
  });
});
