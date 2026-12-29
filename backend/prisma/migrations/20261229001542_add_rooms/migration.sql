-- CreateEnum
CREATE TYPE "Hotel" AS ENUM ('HPJ', 'HJ2', 'HJaD');

-- CreateEnum
CREATE TYPE "RoomType" AS ENUM ('SINGLE', 'DOUBLE', 'DOUBLE_PLUS');

-- CreateEnum
CREATE TYPE "OutdoorArea" AS ENUM ('NONE', 'BALCONY', 'TERRACE');

-- CreateTable
CREATE TABLE "rooms" (
    "id" TEXT NOT NULL,
    "hotel" "Hotel" NOT NULL,
    "roomNumber" TEXT NOT NULL,
    "roomType" "RoomType" NOT NULL,
    "maxOccupancy" INTEGER NOT NULL,
    "outdoorArea" "OutdoorArea" NOT NULL,

    CONSTRAINT "rooms_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "rooms_hotel_roomNumber_key" ON "rooms"("hotel", "roomNumber");
