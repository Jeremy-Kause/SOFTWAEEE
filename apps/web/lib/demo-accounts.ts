// Daftar kredensial publik akun demo hasil seed untuk tombol masuk cepat dan petunjuk PIN juri (SPEC.md bagian 5).
export interface DemoAccountMeta {
  email: string;
  fullName: string;
  family: Array<{ fullName: string; age: number }>;
}

export const DEMO_PASSWORD = "demo12345";
export const DEMO_PIN = "123456";

export const DEMO_ACCOUNTS: DemoAccountMeta[] = [
  {
    email: "demo1@travelwaee.test",
    fullName: "Rina Wulandari",
    family: [
      { fullName: "Rina Wulandari", age: 34 },
      { fullName: "Budi Santoso", age: 36 },
      { fullName: "Dimas Santoso", age: 8 },
      { fullName: "Sari Santoso", age: 5 },
    ],
  },
  {
    email: "demo2@travelwaee.test",
    fullName: "Maya Puspita",
    family: [
      { fullName: "Maya Puspita", age: 35 },
      { fullName: "Andi Wibowo", age: 37 },
      { fullName: "Raka Wibowo", age: 9 },
      { fullName: "Nisa Wibowo", age: 6 },
    ],
  },
  {
    email: "demo3@travelwaee.test",
    fullName: "Dewi Lestari",
    family: [
      { fullName: "Dewi Lestari", age: 33 },
      { fullName: "Hendra Gunawan", age: 35 },
      { fullName: "Bagas Gunawan", age: 7 },
      { fullName: "Citra Gunawan", age: 4 },
    ],
  },
  {
    email: "demo4@travelwaee.test",
    fullName: "Sinta Pramesti",
    family: [
      { fullName: "Sinta Pramesti", age: 36 },
      { fullName: "Yoga Saputra", age: 38 },
      { fullName: "Arif Saputra", age: 10 },
      { fullName: "Laras Saputra", age: 6 },
    ],
  },
];

export function findDemoAccountByEmail(email?: string | null): DemoAccountMeta | undefined {
  if (!email) return undefined;
  const normalized = email.trim().toLowerCase();
  return DEMO_ACCOUNTS.find((account) => account.email.toLowerCase() === normalized);
}

export function findDemoAccountByName(fullName?: string | null): DemoAccountMeta | undefined {
  if (!fullName) return undefined;
  const normalized = fullName.trim().toLowerCase();
  return DEMO_ACCOUNTS.find((account) => account.fullName.toLowerCase() === normalized);
}
