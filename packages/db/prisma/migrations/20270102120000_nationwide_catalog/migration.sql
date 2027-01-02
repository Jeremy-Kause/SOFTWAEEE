-- Kolom tambahan untuk katalog se-Indonesia (Docs/ERD.md). Hanya menambah kolom; data lama tetap ada.

-- AlterTable
ALTER TABLE "cities" ADD COLUMN     "code" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "island" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "latitude" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "longitude" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "province" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "utcOffset" INTEGER NOT NULL DEFAULT 7;

-- AlterTable
ALTER TABLE "stations" ADD COLUMN     "code" TEXT,
ADD COLUMN     "latitude" DOUBLE PRECISION,
ADD COLUMN     "longitude" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "transports" ADD COLUMN     "facilities" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "via" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "hotels" ADD COLUMN     "rating" DOUBLE PRECISION,
ADD COLUMN     "type" TEXT NOT NULL DEFAULT 'Hotel';

