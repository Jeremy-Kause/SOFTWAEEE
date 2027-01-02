-- Tambah kolom koordinat untuk hotel dan tempat wisata (Docs/ERD.md). Hanya menambah kolom; data lama tetap ada.

-- AlterTable
ALTER TABLE "hotels" ADD COLUMN     "latitude" DOUBLE PRECISION,
ADD COLUMN     "longitude" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "attractions" ADD COLUMN     "latitude" DOUBLE PRECISION,
ADD COLUMN     "longitude" DOUBLE PRECISION;
