// Permintaan rencana keluarga Rina (Docs/API.md, endpoint 7 dan 8).
export const USER = "11111111-1111-4111-8111-111111111111";
export const OTHER_USER = "22222222-2222-4222-8222-222222222222";
export const PIN = "123456";
export const UNKNOWN_PLAN = "33333333-3333-4333-8333-333333333333";

export const outbound = { type: "TRANSPORT" as const, refId: "trn-kn72-20270205" };
export const inbound = { type: "TRANSPORT" as const, refId: "trn-kn73-20270207" };
export const hotel = {
  type: "HOTEL" as const,
  refId: "room-griya-family",
  checkIn: "2027-02-05",
  checkOut: "2027-02-07",
};
export const attraction = { type: "ATTRACTION" as const, refId: "atr-taman-sari", date: "2027-02-06" };

export const trip = {
  from: "jakarta",
  to: "yogyakarta",
  startDate: "2027-02-05",
  endDate: "2027-02-07",
  adults: 2,
  childAges: [8, 5],
};
export const manualPlan = { ...trip, budget: null, items: [outbound, hotel, attraction, inbound] };
export const payment = {
  expectedTotal: 4_700_000,
  pin: PIN,
  passengers: [
    { fullName: "Rina Wulandari", age: 34 },
    { fullName: "Budi Santoso", age: 36 },
    { fullName: "Dimas Santoso", age: 8 },
    { fullName: "Sari Santoso", age: 5 },
  ],
};
