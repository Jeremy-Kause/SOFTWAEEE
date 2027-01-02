// Isi database dengan katalog, dan akun demo kalau databasenya masih kosong. Jalankan: npm run db:seed
import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { db } from "../src";
import { createSamplePlan, DEMO_BALANCE, DEMO_FAMILIES } from "../src/sample-plan";
import { generateCatalog } from "./generate";
import { addCatalog, fillNewColumns } from "./seed-catalog";

// Kredensial akun demo memang untuk dibagikan ke juri (SPEC.md bagian 5), bukan rahasia.
const PASSWORD = "demo12345";
const PIN = "123456";

async function main() {
  const catalog = generateCatalog();
  const added = await addCatalog(db, catalog);
  if (await db.user.count()) {
    // Akun, saldo, dan rencana yang ada tidak disentuh
    await fillNewColumns(db, catalog);
    console.log(`Katalog dilengkapi: ${added} baris baru. Akun dan rencana yang ada tidak diubah.`);
    return;
  }

  const accounts = await Promise.all(
    DEMO_FAMILIES.map(async (family, i) => ({
      id: randomUUID(),
      email: `demo${i + 1}@travelwaee.test`,
      family,
      passwordHash: await hashPassword(PASSWORD),
      pinHash: await hashPassword(PIN),
    })),
  );

  await db.$transaction(
    async (tx) => {
      for (const [index, account] of accounts.entries()) {
        const [fullName] = account.family;
        await tx.user.create({
          data: {
            id: account.id,
            name: fullName,
            email: account.email,
            emailVerified: true,
            accounts: {
              create: { accountId: account.id, providerId: "credential", password: account.passwordHash },
            },
            profile: { create: { fullName, balance: DEMO_BALANCE, pinHash: account.pinHash } },
          },
        });
        await createSamplePlan(tx, account.id, account.family, index);
      }
    },
    { timeout: 120_000 }, // ribuan baris; ke Neon bisa lambat
  );

  console.log(`Seed selesai: ${catalog.transports.length} keberangkatan, ${accounts.length} akun demo`);
  console.log(accounts.map((a) => a.email).join(", "), `— password ${PASSWORD}, PIN ${PIN}`);
}

await main();
await db.$disconnect();
