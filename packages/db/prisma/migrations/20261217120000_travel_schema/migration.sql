-- CreateEnum
CREATE TYPE "HubType" AS ENUM ('bandara', 'stasiun', 'terminal', 'pelabuhan');

-- CreateEnum
CREATE TYPE "TransportMode" AS ENUM ('pesawat', 'kereta', 'bus', 'kapal');

-- CreateEnum
CREATE TYPE "FareClass" AS ENUM ('ekonomi', 'bisnis', 'eksekutif');

-- CreateEnum
CREATE TYPE "TripStatus" AS ENUM ('scheduled', 'cancelled');

-- CreateEnum
CREATE TYPE "PassengerType" AS ENUM ('adult', 'child', 'infant');

-- CreateEnum
CREATE TYPE "HotelType" AS ENUM ('hotel', 'guest_house', 'villa', 'apartment');

-- CreateEnum
CREATE TYPE "GuestType" AS ENUM ('keluarga', 'pasangan', 'solo', 'bisnis');

-- CreateEnum
CREATE TYPE "AttractionCategory" AS ENUM ('sejarah', 'alam', 'taman_bermain', 'museum', 'kuliner');

-- CreateEnum
CREATE TYPE "Title" AS ENUM ('Tn', 'Ny', 'Nn', 'An');

-- CreateEnum
CREATE TYPE "Purpose" AS ENUM ('liburan', 'pekerjaan', 'pulang_kampung');

-- CreateEnum
CREATE TYPE "TripType" AS ENUM ('pulang_pergi', 'sekali_jalan');

-- CreateEnum
CREATE TYPE "Priority" AS ENUM ('hemat', 'seimbang', 'cepat');

-- CreateEnum
CREATE TYPE "PlanSource" AS ENUM ('manual', 'agent');

-- CreateEnum
CREATE TYPE "PlanStatus" AS ENUM ('draft', 'approved', 'held', 'paid', 'expired');

-- CreateEnum
CREATE TYPE "PlanItemType" AS ENUM ('transport', 'hotel', 'attraction');

-- CreateEnum
CREATE TYPE "ApprovalKind" AS ENUM ('plan', 'payment');

-- CreateEnum
CREATE TYPE "ApprovalStatus" AS ENUM ('pending', 'approved', 'rejected', 'expired', 'used');

-- CreateEnum
CREATE TYPE "BookingStatus" AS ENUM ('confirmed', 'completed', 'cancelled');

-- CreateTable
CREATE TABLE "cities" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "province" TEXT NOT NULL,
    "timezone" TEXT NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "cities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hubs" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "HubType" NOT NULL,
    "cityId" TEXT NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "minutesToCenter" INTEGER NOT NULL,

    CONSTRAINT "hubs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "areas" (
    "id" TEXT NOT NULL,
    "cityId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "description" TEXT NOT NULL,
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],

    CONSTRAINT "areas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "operators" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "mode" "TransportMode" NOT NULL,
    "logoUrl" TEXT NOT NULL,
    "ratingAvg" DOUBLE PRECISION,
    "ratingCount" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "operators_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "schedules" (
    "id" TEXT NOT NULL,
    "operatorId" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "originHubId" TEXT NOT NULL,
    "destHubId" TEXT NOT NULL,
    "departTime" TEXT NOT NULL,
    "durationMinutes" INTEGER NOT NULL,
    "weekdays" INTEGER[] DEFAULT ARRAY[]::INTEGER[],
    "vehicle" TEXT,
    "facilities" TEXT[] DEFAULT ARRAY[]::TEXT[],

    CONSTRAINT "schedules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fares" (
    "scheduleId" TEXT NOT NULL,
    "fareClass" "FareClass" NOT NULL,
    "adultPrice" INTEGER NOT NULL,
    "capacity" INTEGER NOT NULL,
    "cabinBaggageKg" INTEGER NOT NULL,
    "checkedBaggageKg" INTEGER NOT NULL,
    "refundable" BOOLEAN NOT NULL DEFAULT false,
    "refundFeePercent" INTEGER,
    "reschedulable" BOOLEAN NOT NULL DEFAULT false,
    "rescheduleFee" INTEGER,
    "mealIncluded" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "fares_pkey" PRIMARY KEY ("scheduleId","fareClass")
);

-- CreateTable
CREATE TABLE "trips" (
    "id" TEXT NOT NULL,
    "scheduleId" TEXT NOT NULL,
    "departAt" TIMESTAMP(3) NOT NULL,
    "arriveAt" TIMESTAMP(3) NOT NULL,
    "status" "TripStatus" NOT NULL DEFAULT 'scheduled',

    CONSTRAINT "trips_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trip_fares" (
    "tripId" TEXT NOT NULL,
    "fareClass" "FareClass" NOT NULL,
    "seatsLeft" INTEGER NOT NULL,
    "price" INTEGER NOT NULL,

    CONSTRAINT "trip_fares_pkey" PRIMARY KEY ("tripId","fareClass")
);

-- CreateTable
CREATE TABLE "passenger_rules" (
    "mode" "TransportMode" NOT NULL,
    "type" "PassengerType" NOT NULL,
    "minAge" INTEGER NOT NULL,
    "maxAge" INTEGER NOT NULL,
    "pricePercent" INTEGER NOT NULL,
    "getsSeat" BOOLEAN NOT NULL,
    "maxPerAdult" INTEGER,

    CONSTRAINT "passenger_rules_pkey" PRIMARY KEY ("mode","type")
);

-- CreateTable
CREATE TABLE "hotels" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "HotelType" NOT NULL,
    "star" INTEGER NOT NULL,
    "areaId" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "description" TEXT NOT NULL,
    "photos" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "facilities" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "checkInTime" TEXT NOT NULL,
    "checkOutTime" TEXT NOT NULL,
    "childPolicy" TEXT NOT NULL,
    "ratingAvg" DOUBLE PRECISION NOT NULL,
    "ratingCount" INTEGER NOT NULL,

    CONSTRAINT "hotels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rooms" (
    "id" TEXT NOT NULL,
    "hotelId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "beds" TEXT NOT NULL,
    "maxAdults" INTEGER NOT NULL,
    "maxChildren" INTEGER NOT NULL,
    "sizeM2" INTEGER,
    "facilities" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "extraBedPrice" INTEGER,

    CONSTRAINT "rooms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rates" (
    "id" TEXT NOT NULL,
    "roomId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "breakfastIncluded" BOOLEAN NOT NULL DEFAULT false,
    "refundable" BOOLEAN NOT NULL DEFAULT false,
    "freeCancelDays" INTEGER,

    CONSTRAINT "rates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rate_nights" (
    "rateId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "roomsLeft" INTEGER NOT NULL,
    "price" INTEGER NOT NULL,

    CONSTRAINT "rate_nights_pkey" PRIMARY KEY ("rateId","date")
);

-- CreateTable
CREATE TABLE "hotel_reviews" (
    "id" TEXT NOT NULL,
    "hotelId" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "body" TEXT NOT NULL,
    "guestType" "GuestType",
    "alias" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "hotel_reviews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attractions" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" "AttractionCategory" NOT NULL,
    "cityId" TEXT NOT NULL,
    "areaId" TEXT NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "openHours" JSONB NOT NULL,
    "visitMinutes" INTEGER NOT NULL,
    "suitableFor" TEXT,
    "photos" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "description" TEXT NOT NULL,
    "ratingAvg" DOUBLE PRECISION,
    "ratingCount" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "attractions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attraction_tickets" (
    "id" TEXT NOT NULL,
    "attractionId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "adultPrice" INTEGER NOT NULL,
    "childPrice" INTEGER NOT NULL,
    "childMinAge" INTEGER NOT NULL,
    "childMaxAge" INTEGER NOT NULL,
    "sessions" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "entryInstructions" TEXT NOT NULL,
    "refundable" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "attraction_tickets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ticket_days" (
    "ticketId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "quotaLeft" INTEGER NOT NULL,
    "adultPrice" INTEGER NOT NULL,
    "childPrice" INTEGER NOT NULL,

    CONSTRAINT "ticket_days_pkey" PRIMARY KEY ("ticketId","date")
);

-- CreateTable
CREATE TABLE "profiles" (
    "id" UUID NOT NULL,
    "fullName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "balance" INTEGER NOT NULL,
    "pinHash" TEXT NOT NULL,
    "pinFailedCount" INTEGER NOT NULL DEFAULT 0,
    "pinLockedUntil" TIMESTAMP(3),

    CONSTRAINT "profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "travelers" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "title" "Title" NOT NULL,
    "fullName" TEXT NOT NULL,
    "birthDate" DATE NOT NULL,
    "relation" TEXT,

    CONSTRAINT "travelers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trip_briefs" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "sessionId" UUID,
    "purpose" "Purpose",
    "originId" TEXT,
    "destinationId" TEXT,
    "tripType" "TripType",
    "departDate" DATE,
    "returnDate" DATE,
    "adults" INTEGER,
    "childAges" INTEGER[] DEFAULT ARRAY[]::INTEGER[],
    "infants" INTEGER NOT NULL DEFAULT 0,
    "modes" "TransportMode"[] DEFAULT ARRAY[]::"TransportMode"[],
    "needHotel" BOOLEAN,
    "areaId" TEXT,
    "requiredFacilities" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "budget" INTEGER,
    "priority" "Priority",
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "trip_briefs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "plans" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "source" "PlanSource" NOT NULL,
    "briefId" UUID,
    "label" TEXT,
    "reason" TEXT,
    "status" "PlanStatus" NOT NULL DEFAULT 'draft',
    "adults" INTEGER NOT NULL,
    "childAges" INTEGER[] DEFAULT ARRAY[]::INTEGER[],
    "infants" INTEGER NOT NULL DEFAULT 0,
    "budget" INTEGER,
    "heldUntil" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "plan_items" (
    "id" UUID NOT NULL,
    "planId" UUID NOT NULL,
    "type" "PlanItemType" NOT NULL,
    "tripId" TEXT,
    "fareClass" "FareClass",
    "rateId" TEXT,
    "checkIn" DATE,
    "checkOut" DATE,
    "ticketId" TEXT,
    "visitDate" DATE,
    "quantity" INTEGER NOT NULL,
    "startAt" TIMESTAMP(3) NOT NULL,
    "endAt" TIMESTAMP(3) NOT NULL,
    "lockedSubtotal" INTEGER,

    CONSTRAINT "plan_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "plan_passengers" (
    "id" UUID NOT NULL,
    "planId" UUID NOT NULL,
    "travelerId" UUID,
    "title" "Title" NOT NULL,
    "fullName" TEXT NOT NULL,
    "birthDate" DATE NOT NULL,
    "type" "PassengerType" NOT NULL,

    CONSTRAINT "plan_passengers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "approvals" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "planId" UUID NOT NULL,
    "sessionId" UUID,
    "kind" "ApprovalKind" NOT NULL,
    "payload" JSONB NOT NULL,
    "payloadHash" TEXT NOT NULL,
    "status" "ApprovalStatus" NOT NULL DEFAULT 'pending',
    "note" TEXT,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "decidedAt" TIMESTAMP(3),
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "approvals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bookings" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "planId" UUID NOT NULL,
    "approvalId" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "startDate" DATE NOT NULL,
    "total" INTEGER NOT NULL,
    "status" "BookingStatus" NOT NULL DEFAULT 'confirmed',
    "idempotencyKey" TEXT NOT NULL,
    "paidAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bookings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "booking_items" (
    "id" UUID NOT NULL,
    "bookingId" UUID NOT NULL,
    "planItemId" UUID NOT NULL,
    "type" "PlanItemType" NOT NULL,
    "code" TEXT NOT NULL,
    "status" "BookingStatus" NOT NULL DEFAULT 'confirmed',
    "summary" TEXT NOT NULL,
    "startAt" TIMESTAMP(3) NOT NULL,
    "endAt" TIMESTAMP(3) NOT NULL,
    "passengers" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "qrData" TEXT NOT NULL,
    "instructions" TEXT NOT NULL,

    CONSTRAINT "booking_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "agent_sessions" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "title" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "agent_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "agent_messages" (
    "id" UUID NOT NULL,
    "sessionId" UUID NOT NULL,
    "seq" INTEGER NOT NULL,
    "role" TEXT NOT NULL,
    "parts" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "agent_messages_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "hubs_cityId_idx" ON "hubs"("cityId");

-- CreateIndex
CREATE INDEX "areas_cityId_idx" ON "areas"("cityId");

-- CreateIndex
CREATE INDEX "schedules_originHubId_destHubId_idx" ON "schedules"("originHubId", "destHubId");

-- CreateIndex
CREATE INDEX "trips_scheduleId_departAt_idx" ON "trips"("scheduleId", "departAt");

-- CreateIndex
CREATE INDEX "trips_departAt_idx" ON "trips"("departAt");

-- CreateIndex
CREATE INDEX "hotels_areaId_idx" ON "hotels"("areaId");

-- CreateIndex
CREATE INDEX "rooms_hotelId_idx" ON "rooms"("hotelId");

-- CreateIndex
CREATE INDEX "rates_roomId_idx" ON "rates"("roomId");

-- CreateIndex
CREATE INDEX "hotel_reviews_hotelId_idx" ON "hotel_reviews"("hotelId");

-- CreateIndex
CREATE INDEX "attractions_cityId_idx" ON "attractions"("cityId");

-- CreateIndex
CREATE INDEX "attraction_tickets_attractionId_idx" ON "attraction_tickets"("attractionId");

-- CreateIndex
CREATE INDEX "travelers_userId_idx" ON "travelers"("userId");

-- CreateIndex
CREATE INDEX "trip_briefs_userId_idx" ON "trip_briefs"("userId");

-- CreateIndex
CREATE INDEX "plans_userId_status_idx" ON "plans"("userId", "status");

-- CreateIndex
CREATE INDEX "plans_briefId_idx" ON "plans"("briefId");

-- CreateIndex
CREATE INDEX "plan_items_planId_idx" ON "plan_items"("planId");

-- CreateIndex
CREATE INDEX "plan_passengers_planId_idx" ON "plan_passengers"("planId");

-- CreateIndex
CREATE INDEX "approvals_userId_status_idx" ON "approvals"("userId", "status");

-- CreateIndex
CREATE INDEX "approvals_planId_idx" ON "approvals"("planId");

-- CreateIndex
CREATE UNIQUE INDEX "bookings_planId_key" ON "bookings"("planId");

-- CreateIndex
CREATE UNIQUE INDEX "bookings_approvalId_key" ON "bookings"("approvalId");

-- CreateIndex
CREATE UNIQUE INDEX "bookings_idempotencyKey_key" ON "bookings"("idempotencyKey");

-- CreateIndex
CREATE INDEX "bookings_userId_idx" ON "bookings"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "booking_items_planItemId_key" ON "booking_items"("planItemId");

-- CreateIndex
CREATE UNIQUE INDEX "booking_items_code_key" ON "booking_items"("code");

-- CreateIndex
CREATE INDEX "booking_items_bookingId_idx" ON "booking_items"("bookingId");

-- CreateIndex
CREATE INDEX "agent_sessions_userId_idx" ON "agent_sessions"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "agent_messages_sessionId_seq_key" ON "agent_messages"("sessionId", "seq");

-- AddForeignKey
ALTER TABLE "hubs" ADD CONSTRAINT "hubs_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "cities"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "areas" ADD CONSTRAINT "areas_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "cities"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "schedules" ADD CONSTRAINT "schedules_operatorId_fkey" FOREIGN KEY ("operatorId") REFERENCES "operators"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "schedules" ADD CONSTRAINT "schedules_originHubId_fkey" FOREIGN KEY ("originHubId") REFERENCES "hubs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "schedules" ADD CONSTRAINT "schedules_destHubId_fkey" FOREIGN KEY ("destHubId") REFERENCES "hubs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fares" ADD CONSTRAINT "fares_scheduleId_fkey" FOREIGN KEY ("scheduleId") REFERENCES "schedules"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trips" ADD CONSTRAINT "trips_scheduleId_fkey" FOREIGN KEY ("scheduleId") REFERENCES "schedules"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trip_fares" ADD CONSTRAINT "trip_fares_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "trips"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hotels" ADD CONSTRAINT "hotels_areaId_fkey" FOREIGN KEY ("areaId") REFERENCES "areas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rooms" ADD CONSTRAINT "rooms_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "hotels"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rates" ADD CONSTRAINT "rates_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "rooms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rate_nights" ADD CONSTRAINT "rate_nights_rateId_fkey" FOREIGN KEY ("rateId") REFERENCES "rates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hotel_reviews" ADD CONSTRAINT "hotel_reviews_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "hotels"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attractions" ADD CONSTRAINT "attractions_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "cities"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attractions" ADD CONSTRAINT "attractions_areaId_fkey" FOREIGN KEY ("areaId") REFERENCES "areas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attraction_tickets" ADD CONSTRAINT "attraction_tickets_attractionId_fkey" FOREIGN KEY ("attractionId") REFERENCES "attractions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ticket_days" ADD CONSTRAINT "ticket_days_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "attraction_tickets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plans" ADD CONSTRAINT "plans_briefId_fkey" FOREIGN KEY ("briefId") REFERENCES "trip_briefs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_items" ADD CONSTRAINT "plan_items_planId_fkey" FOREIGN KEY ("planId") REFERENCES "plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_items" ADD CONSTRAINT "plan_items_tripId_fareClass_fkey" FOREIGN KEY ("tripId", "fareClass") REFERENCES "trip_fares"("tripId", "fareClass") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_items" ADD CONSTRAINT "plan_items_rateId_fkey" FOREIGN KEY ("rateId") REFERENCES "rates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_items" ADD CONSTRAINT "plan_items_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "attraction_tickets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_passengers" ADD CONSTRAINT "plan_passengers_planId_fkey" FOREIGN KEY ("planId") REFERENCES "plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "approvals" ADD CONSTRAINT "approvals_planId_fkey" FOREIGN KEY ("planId") REFERENCES "plans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_planId_fkey" FOREIGN KEY ("planId") REFERENCES "plans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking_items" ADD CONSTRAINT "booking_items_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "bookings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agent_messages" ADD CONSTRAINT "agent_messages_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "agent_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

