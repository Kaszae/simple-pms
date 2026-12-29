-- CreateTable
CREATE TABLE "reservations" (
    "id" TEXT NOT NULL,
    "guestId" TEXT NOT NULL,
    "roomId" TEXT NOT NULL,
    "arrivalDate" DATE NOT NULL,
    "departureDate" DATE NOT NULL,
    "guestCount" INTEGER NOT NULL,
    "notes" TEXT,

    CONSTRAINT "reservations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "reservations_roomId_idx" ON "reservations"("roomId");

-- CreateIndex
CREATE INDEX "reservations_guestId_idx" ON "reservations"("guestId");

-- AddForeignKey
ALTER TABLE "reservations" ADD CONSTRAINT "reservations_guestId_fkey" FOREIGN KEY ("guestId") REFERENCES "guests"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reservations" ADD CONSTRAINT "reservations_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "rooms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- ---------------------------------------------------------------------------
-- Eigene Regeln (von Hand ergänzt, Prisma kann sie nicht ausdrücken)
-- ---------------------------------------------------------------------------

-- Erweiterung, damit im Exclusion Constraint auch "gleiches Zimmer" (=) geprüft werden kann
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- Keine Doppelbuchung: Für dasselbe Zimmer dürfen sich zwei Zeiträume nicht überschneiden.
-- '[)' = Anreisetag zählt, Abreisetag nicht. Wer am 7. abreist, macht Platz für eine Anreise am 7.
ALTER TABLE "reservations" ADD CONSTRAINT "reservations_no_overlap"
    EXCLUDE USING gist ("roomId" WITH =, daterange("arrivalDate", "departureDate", '[)') WITH &&);

-- Abreise muss nach der Anreise liegen (mindestens eine Nacht)
ALTER TABLE "reservations" ADD CONSTRAINT "reservations_departure_after_arrival"
    CHECK ("departureDate" > "arrivalDate");

-- Mindestens eine Person
ALTER TABLE "reservations" ADD CONSTRAINT "reservations_guest_count_positive"
    CHECK ("guestCount" >= 1);
