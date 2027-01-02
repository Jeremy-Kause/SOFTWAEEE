// Tulis katalog ke database. Baris yang sudah ada tidak ditimpa, supaya stok, harga, dan rencana pengguna tetap.
import type { db } from "../src";
import { dailyDepartures } from "./departures";
import type { generateCatalog } from "./generate";

type Tx = Parameters<Parameters<typeof db.$transaction>[0]>[0];
type Db = typeof db | Tx;
type Catalog = ReturnType<typeof generateCatalog>;

const BATCH_SIZE = 1_000;

function chunk<T>(items: T[], size = BATCH_SIZE): T[][] {
  const batches: T[][] = [];
  for (let i = 0; i < items.length; i += size) batches.push(items.slice(i, i + size));
  return batches;
}

export async function addCatalog(client: Db, catalog: Catalog): Promise<number> {
  const skipDuplicates = true;
  let total = 0;

  // Tabel kecil dikirim sekali jalan
  for (const result of [
    await client.city.createMany({ data: catalog.cities, skipDuplicates }),
    await client.station.createMany({ data: catalog.stations, skipDuplicates }),
    await client.hotel.createMany({ data: catalog.hotels, skipDuplicates }),
    await client.room.createMany({ data: catalog.rooms, skipDuplicates }),
    await client.attraction.createMany({ data: catalog.attractions, skipDuplicates }),
  ]) {
    total += result.count;
  }

  // Tabel besar dipecah agar tidak melewati batas 65.535 parameter PostgreSQL
  for (const batch of chunk(catalog.transports)) {
    total += (await client.transport.createMany({ data: batch, skipDuplicates })).count;
  }
  for (const batch of chunk(catalog.roomNights)) {
    total += (await client.roomNight.createMany({ data: batch, skipDuplicates })).count;
  }
  return total;
}

// Isi kolom dari migrasi nationwide_catalog pada baris yang lebih tua daripada migrasinya
export async function fillNewColumns(client: Db, catalog: Catalog): Promise<void> {
  const [legacyCities, legacyStations, legacyHotels, legacyTransports] = await Promise.all([
    client.city.findMany({ where: { code: "" }, select: { id: true } }),
    client.station.findMany({ where: { code: null }, select: { id: true } }),
    client.hotel.findMany({ where: { rating: null }, select: { id: true } }),
    client.transport.findMany({ where: { facilities: { isEmpty: true } }, select: { id: true } }),
  ]);

  const legacyCityIds = new Set(legacyCities.map(({ id }) => id));
  for (const { id, name: _name, ...columns } of catalog.cities) {
    if (!legacyCityIds.has(id)) continue;
    await client.city.updateMany({ where: { id, code: "" }, data: columns });
  }

  const legacyStationIds = new Set(legacyStations.map(({ id }) => id));
  for (const { id, code, latitude, longitude } of catalog.stations) {
    if (!legacyStationIds.has(id)) continue;
    await client.station.updateMany({ where: { id, code: null }, data: { code, latitude, longitude } });
  }

  const legacyHotelIds = new Set(legacyHotels.map(({ id }) => id));
  for (const { id, type, rating } of catalog.hotels) {
    if (!legacyHotelIds.has(id)) continue;
    await client.hotel.updateMany({ where: { id, rating: null }, data: { type, rating } });
  }

  if (legacyTransports.length === 0) return;
  const legacyPrefixes = new Set(legacyTransports.map(({ id }) => id.replace(/-\d{8}$/, "")));
  for (const { id, via, facilities } of dailyDepartures()) {
    if (!legacyPrefixes.has(id)) continue;
    await client.transport.updateMany({
      where: { id: { startsWith: `${id}-` }, facilities: { isEmpty: true } },
      data: { via, facilities },
    });
  }
}
