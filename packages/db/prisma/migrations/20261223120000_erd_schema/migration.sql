-- Ganti skema 17 Desember dengan rancangan Docs/ERD.md. Tabel login (Better Auth) tidak disentuh.
-- Isi tabel lama ikut terhapus.

-- DropTable
DROP TABLE
  "cities",
  "hubs",
  "areas",
  "operators",
  "schedules",
  "fares",
  "trips",
  "trip_fares",
  "passenger_rules",
  "hotels",
  "rooms",
  "rates",
  "rate_nights",
  "hotel_reviews",
  "attractions",
  "attraction_tickets",
  "ticket_days",
  "profiles",
  "travelers",
  "trip_briefs",
  "plans",
  "plan_items",
  "plan_passengers",
  "approvals",
  "bookings",
  "booking_items",
  "agent_sessions",
  "agent_messages"
CASCADE;

-- DropEnum
DROP TYPE
  "HubType",
  "TransportMode",
  "FareClass",
  "TripStatus",
  "PassengerType",
  "HotelType",
  "GuestType",
  "AttractionCategory",
  "Title",
  "Purpose",
  "TripType",
  "Priority",
  "PlanSource",
  "PlanStatus",
  "PlanItemType",
  "ApprovalKind",
  "ApprovalStatus",
  "BookingStatus";

-- CreateEnum
CREATE TYPE "TravelMode" AS ENUM ('TRAIN', 'BUS', 'PLANE');

-- CreateEnum
CREATE TYPE "PlanStatus" AS ENUM ('DRAFT', 'ACTIVE', 'DISRUPTED');

-- CreateEnum
CREATE TYPE "ItemType" AS ENUM ('TRANSPORT', 'HOTEL', 'ATTRACTION');

-- CreateEnum
CREATE TYPE "ItemStatus" AS ENUM ('ACTIVE', 'DISRUPTED', 'AFFECTED', 'REPLACED', 'CANCELED');

-- CreateEnum
CREATE TYPE "PaymentType" AS ENUM ('PAYMENT', 'REFUND');

-- CreateEnum
CREATE TYPE "EventActor" AS ENUM ('USER', 'AGENT', 'SYSTEM');

-- CreateEnum
CREATE TYPE "DisruptionType" AS ENUM ('CANCELED', 'DELAYED');

-- CreateEnum
CREATE TYPE "DisruptionStatus" AS ENUM ('OPEN', 'RESOLVED');

-- CreateEnum
CREATE TYPE "RepairLabel" AS ENUM ('CHEAPEST', 'FASTEST', 'COMFORTABLE', 'MANUAL', 'KEEP');

-- CreateEnum
CREATE TYPE "RepairStatus" AS ENUM ('PROPOSED', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "RepairAction" AS ENUM ('REPLACE', 'UPDATE');

-- CreateTable
CREATE TABLE "cities" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "cities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "stations" (
    "id" TEXT NOT NULL,
    "cityId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "TravelMode" NOT NULL,

    CONSTRAINT "stations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transports" (
    "id" TEXT NOT NULL,
    "mode" "TravelMode" NOT NULL,
    "operator" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "class" TEXT NOT NULL,
    "originId" TEXT NOT NULL,
    "destinationId" TEXT NOT NULL,
    "departAt" TIMESTAMP(3) NOT NULL,
    "arriveAt" TIMESTAMP(3) NOT NULL,
    "price" INTEGER NOT NULL,
    "seatsLeft" INTEGER NOT NULL,

    CONSTRAINT "transports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hotels" (
    "id" TEXT NOT NULL,
    "cityId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "area" TEXT NOT NULL,
    "stars" INTEGER NOT NULL,
    "description" TEXT NOT NULL,
    "facilities" TEXT[],
    "checkInTime" TEXT NOT NULL,
    "checkOutTime" TEXT NOT NULL,
    "changeFee" INTEGER NOT NULL,

    CONSTRAINT "hotels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rooms" (
    "id" TEXT NOT NULL,
    "hotelId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "capacity" INTEGER NOT NULL,

    CONSTRAINT "rooms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "room_nights" (
    "roomId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "price" INTEGER NOT NULL,
    "roomsLeft" INTEGER NOT NULL,

    CONSTRAINT "room_nights_pkey" PRIMARY KEY ("roomId","date")
);

-- CreateTable
CREATE TABLE "attractions" (
    "id" TEXT NOT NULL,
    "cityId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "price" INTEGER NOT NULL,
    "openTime" TEXT NOT NULL,
    "closeTime" TEXT NOT NULL,
    "closedDays" INTEGER[],

    CONSTRAINT "attractions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "profiles" (
    "id" UUID NOT NULL,
    "fullName" TEXT NOT NULL,
    "balance" INTEGER NOT NULL,
    "pinHash" TEXT NOT NULL,
    "pinAttempts" INTEGER NOT NULL DEFAULT 0,
    "pinLockedUntil" TIMESTAMP(3),

    CONSTRAINT "profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "plans" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "originCityId" TEXT NOT NULL,
    "destinationCityId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "startDate" DATE NOT NULL,
    "endDate" DATE NOT NULL,
    "adults" INTEGER NOT NULL,
    "childAges" INTEGER[],
    "budget" INTEGER,
    "summary" TEXT,
    "status" "PlanStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "plan_passengers" (
    "id" UUID NOT NULL,
    "planId" UUID NOT NULL,
    "fullName" TEXT NOT NULL,
    "age" INTEGER NOT NULL,

    CONSTRAINT "plan_passengers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "plan_items" (
    "id" UUID NOT NULL,
    "planId" UUID NOT NULL,
    "dependsOnItemId" UUID,
    "type" "ItemType" NOT NULL,
    "transportId" TEXT,
    "roomId" TEXT,
    "attractionId" TEXT,
    "startAt" TIMESTAMP(3) NOT NULL,
    "endAt" TIMESTAMP(3) NOT NULL,
    "quantity" INTEGER NOT NULL,
    "price" INTEGER NOT NULL,
    "status" "ItemStatus" NOT NULL DEFAULT 'ACTIVE',
    "statusReason" TEXT,
    "bookingCode" TEXT,

    CONSTRAINT "plan_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments" (
    "id" UUID NOT NULL,
    "planId" UUID NOT NULL,
    "repairOptionId" UUID,
    "type" "PaymentType" NOT NULL,
    "amount" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "plan_events" (
    "id" UUID NOT NULL,
    "planId" UUID NOT NULL,
    "actor" "EventActor" NOT NULL,
    "message" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "plan_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "chats" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "planId" UUID,
    "messages" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "chats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "disruptions" (
    "id" UUID NOT NULL,
    "planItemId" UUID NOT NULL,
    "type" "DisruptionType" NOT NULL,
    "delayMinutes" INTEGER,
    "reason" TEXT NOT NULL,
    "status" "DisruptionStatus" NOT NULL DEFAULT 'OPEN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "disruptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "repair_options" (
    "id" UUID NOT NULL,
    "disruptionId" UUID NOT NULL,
    "label" "RepairLabel" NOT NULL,
    "isRecommended" BOOLEAN NOT NULL DEFAULT false,
    "reason" TEXT NOT NULL,
    "notes" TEXT[],
    "priceDiff" INTEGER NOT NULL,
    "status" "RepairStatus" NOT NULL DEFAULT 'PROPOSED',
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "repair_options_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "repair_changes" (
    "id" UUID NOT NULL,
    "optionId" UUID NOT NULL,
    "planItemId" UUID NOT NULL,
    "action" "RepairAction" NOT NULL,
    "transportId" TEXT,
    "startAt" TIMESTAMP(3),
    "endAt" TIMESTAMP(3),
    "newPrice" INTEGER NOT NULL,
    "fee" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "repair_changes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "stations_cityId_idx" ON "stations"("cityId");

-- CreateIndex
CREATE INDEX "transports_originId_destinationId_departAt_idx" ON "transports"("originId", "destinationId", "departAt");

-- CreateIndex
CREATE INDEX "hotels_cityId_idx" ON "hotels"("cityId");

-- CreateIndex
CREATE INDEX "rooms_hotelId_idx" ON "rooms"("hotelId");

-- CreateIndex
CREATE INDEX "attractions_cityId_idx" ON "attractions"("cityId");

-- CreateIndex
CREATE INDEX "plans_userId_idx" ON "plans"("userId");

-- CreateIndex
CREATE INDEX "plan_passengers_planId_idx" ON "plan_passengers"("planId");

-- CreateIndex
CREATE INDEX "plan_items_planId_idx" ON "plan_items"("planId");

-- CreateIndex
CREATE INDEX "plan_items_transportId_idx" ON "plan_items"("transportId");

-- CreateIndex
CREATE INDEX "payments_planId_idx" ON "payments"("planId");

-- CreateIndex
CREATE INDEX "plan_events_planId_idx" ON "plan_events"("planId");

-- CreateIndex
CREATE INDEX "chats_userId_idx" ON "chats"("userId");

-- CreateIndex
CREATE INDEX "disruptions_planItemId_idx" ON "disruptions"("planItemId");

-- CreateIndex
CREATE INDEX "repair_options_disruptionId_idx" ON "repair_options"("disruptionId");

-- CreateIndex
CREATE INDEX "repair_changes_optionId_idx" ON "repair_changes"("optionId");

-- CreateIndex
CREATE INDEX "repair_changes_planItemId_idx" ON "repair_changes"("planItemId");

-- AddForeignKey
ALTER TABLE "stations" ADD CONSTRAINT "stations_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "cities"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transports" ADD CONSTRAINT "transports_originId_fkey" FOREIGN KEY ("originId") REFERENCES "stations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transports" ADD CONSTRAINT "transports_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "stations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hotels" ADD CONSTRAINT "hotels_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "cities"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rooms" ADD CONSTRAINT "rooms_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "hotels"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "room_nights" ADD CONSTRAINT "room_nights_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "rooms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attractions" ADD CONSTRAINT "attractions_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "cities"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_id_fkey" FOREIGN KEY ("id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plans" ADD CONSTRAINT "plans_userId_fkey" FOREIGN KEY ("userId") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plans" ADD CONSTRAINT "plans_originCityId_fkey" FOREIGN KEY ("originCityId") REFERENCES "cities"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plans" ADD CONSTRAINT "plans_destinationCityId_fkey" FOREIGN KEY ("destinationCityId") REFERENCES "cities"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_passengers" ADD CONSTRAINT "plan_passengers_planId_fkey" FOREIGN KEY ("planId") REFERENCES "plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_items" ADD CONSTRAINT "plan_items_planId_fkey" FOREIGN KEY ("planId") REFERENCES "plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_items" ADD CONSTRAINT "plan_items_dependsOnItemId_fkey" FOREIGN KEY ("dependsOnItemId") REFERENCES "plan_items"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_items" ADD CONSTRAINT "plan_items_transportId_fkey" FOREIGN KEY ("transportId") REFERENCES "transports"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_items" ADD CONSTRAINT "plan_items_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "rooms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_items" ADD CONSTRAINT "plan_items_attractionId_fkey" FOREIGN KEY ("attractionId") REFERENCES "attractions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_planId_fkey" FOREIGN KEY ("planId") REFERENCES "plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_repairOptionId_fkey" FOREIGN KEY ("repairOptionId") REFERENCES "repair_options"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_events" ADD CONSTRAINT "plan_events_planId_fkey" FOREIGN KEY ("planId") REFERENCES "plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chats" ADD CONSTRAINT "chats_userId_fkey" FOREIGN KEY ("userId") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chats" ADD CONSTRAINT "chats_planId_fkey" FOREIGN KEY ("planId") REFERENCES "plans"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "disruptions" ADD CONSTRAINT "disruptions_planItemId_fkey" FOREIGN KEY ("planItemId") REFERENCES "plan_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "repair_options" ADD CONSTRAINT "repair_options_disruptionId_fkey" FOREIGN KEY ("disruptionId") REFERENCES "disruptions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "repair_changes" ADD CONSTRAINT "repair_changes_optionId_fkey" FOREIGN KEY ("optionId") REFERENCES "repair_options"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "repair_changes" ADD CONSTRAINT "repair_changes_planItemId_fkey" FOREIGN KEY ("planItemId") REFERENCES "plan_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "repair_changes" ADD CONSTRAINT "repair_changes_transportId_fkey" FOREIGN KEY ("transportId") REFERENCES "transports"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Hanya satu rujukan katalog yang terisi, sesuai "type" (Prisma tidak bisa menulis CHECK di skema).
ALTER TABLE "plan_items" ADD CONSTRAINT "plan_items_ref_check" CHECK (
  num_nonnulls("transportId", "roomId", "attractionId") = 1 AND
  CASE "type"
    WHEN 'TRANSPORT' THEN "transportId" IS NOT NULL
    WHEN 'HOTEL' THEN "roomId" IS NOT NULL
    ELSE "attractionId" IS NOT NULL
  END
);
