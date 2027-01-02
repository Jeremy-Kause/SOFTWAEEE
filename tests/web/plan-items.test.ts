// Pengujian daftar pesanan yang dikirim saat satu pesanan di draf diganti atau dihapus.
import type { Plan, PlanItem } from "@buywaee/contracts";
import { describe, expect, it } from "vitest";
import { planDestinations, replaceItem } from "@/lib/plan-items";

const item = (id: string, type: PlanItem["type"], refId: string, startAt: string, endAt: string, status: PlanItem["status"] = "ACTIVE") =>
  ({ id, type, refId, startAt: `${startAt}:00+08:00`, endAt: `${endAt}:00+08:00`, status }) as PlanItem;
const items = [
  item("i1", "TRANSPORT", "trn-1", "2027-02-05T08:00", "2027-02-05T15:00"),
  item("i2", "HOTEL", "room-1", "2027-02-05T14:00", "2027-02-07T12:00"),
  item("i3", "ATTRACTION", "atr-1", "2027-02-06T09:00", "2027-02-06T11:00"),
  item("i4", "TRANSPORT", "trn-lama", "2027-02-07T16:00", "2027-02-07T23:00", "REPLACED"),
];

describe("replaceItem", () => {
  it("mengganti satu pesanan dan mengirim ulang yang lain apa adanya, tanpa riwayat", () => {
    expect(replaceItem(items, "i1", { type: "TRANSPORT", refId: "trn-2" })).toEqual([
      { type: "TRANSPORT", refId: "trn-2" },
      { type: "HOTEL", refId: "room-1", checkIn: "2027-02-05", checkOut: "2027-02-07" },
      { type: "ATTRACTION", refId: "atr-1", date: "2027-02-06" },
    ]);
  });

  it("menghapus pesanan kalau tidak ada gantinya", () => {
    expect(replaceItem(items, "i3", null).map(({ refId }) => refId)).toEqual(["trn-1", "room-1"]);
  });
});

describe("planDestinations", () => {
  const ride = (fromCity: string, city: string) => ({ type: "TRANSPORT", status: "ACTIVE", fromCity, city }) as PlanItem;
  const stay = (city: string) => ({ type: "HOTEL", status: "ACTIVE", city }) as PlanItem;
  const plan = (from: string, to: string, list: PlanItem[]) => ({ from, to, items: list }) as Plan;

  it("menyebut kota tempat menginap, bukan kota transit", () => {
    const route = [ride("Jakarta", "Surabaya"), ride("Surabaya", "Malang"), stay("Malang"), ride("Malang", "Denpasar"), stay("Denpasar")];

    expect(planDestinations(plan("Jakarta", "Denpasar", route))).toBe("Malang dan Denpasar");
  });

  it("memakai kota tujuan kalau tidak menginap", () => {
    expect(planDestinations(plan("Jakarta", "Bandung", [ride("Jakarta", "Bandung")]))).toBe("Bandung");
  });

  it("menulis tiga kota dengan koma", () => {
    expect(planDestinations(plan("Jakarta", "Lombok", [stay("Malang"), stay("Denpasar"), stay("Lombok")]))).toBe(
      "Malang, Denpasar, dan Lombok",
    );
  });
});
