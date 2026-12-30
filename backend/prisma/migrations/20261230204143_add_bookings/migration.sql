-- Migration add_bookings: Buchung als Klammer um eine oder mehrere Reservierungen.
-- Von Hand angepasst, damit bestehende Reservierungen erhalten bleiben (Datenübernahme).
-- Die eigenen Regeln aus add_reservations (Exclusion Constraint, Checks) werden hier nicht angefasst.

-- AlterEnum: neuer Bereich im Audit-Log
ALTER TYPE "AuditEntity" ADD VALUE 'BOOKING';

-- CreateTable: Buchungen
CREATE TABLE "bookings" (
    "id" TEXT NOT NULL,
    "bookerId" TEXT NOT NULL,
    "notes" TEXT,

    CONSTRAINT "bookings_pkey" PRIMARY KEY ("id")
);

-- ---------------------------------------------------------------------------
-- Datenübernahme (von Hand ergänzt)
-- ---------------------------------------------------------------------------

-- 1. Neue Spalte erst ohne Pflicht anlegen, weil bestehende Zeilen noch keinen Wert haben
ALTER TABLE "reservations" ADD COLUMN "bookingId" TEXT;

-- 2. Jede bestehende Reservierung bekommt ihre eigene Buchung.
--    Der bisherige Gast wird zum Bucher, die Bemerkungen wandern mit.
--    Die Buchung bekommt dieselbe ID wie die Reservierung, dann ist die Zuordnung eindeutig.
INSERT INTO "bookings" ("id", "bookerId", "notes")
SELECT "id", "guestId", "notes" FROM "reservations";

UPDATE "reservations" SET "bookingId" = "id";

-- 3. Jetzt hat jede Reservierung eine Buchung -> Spalte zur Pflicht machen
ALTER TABLE "reservations" ALTER COLUMN "bookingId" SET NOT NULL;

-- ---------------------------------------------------------------------------
-- Alte Spalten entfernen (von Prisma erzeugt)
-- ---------------------------------------------------------------------------

-- DropForeignKey
ALTER TABLE "reservations" DROP CONSTRAINT "reservations_guestId_fkey";

-- DropIndex
DROP INDEX "reservations_guestId_idx";

-- AlterTable
ALTER TABLE "reservations" DROP COLUMN "guestId",
DROP COLUMN "notes";

-- CreateIndex
CREATE INDEX "bookings_bookerId_idx" ON "bookings"("bookerId");

-- CreateIndex
CREATE INDEX "reservations_bookingId_idx" ON "reservations"("bookingId");

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_bookerId_fkey" FOREIGN KEY ("bookerId") REFERENCES "guests"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reservations" ADD CONSTRAINT "reservations_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "bookings"("id") ON DELETE CASCADE ON UPDATE CASCADE;
