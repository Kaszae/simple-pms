-- Migration move_checked_in_to_booking: Der Check-in-Haken wandert von der Reservierung (pro Zimmer)
-- zur Buchung, weil alle Zimmer einer Buchung zusammen anreisen.
-- Von Hand geschrieben, damit bereits gesetzte Haken erhalten bleiben.

-- 1. Neue Spalte an der Buchung
ALTER TABLE "bookings" ADD COLUMN "checkedIn" BOOLEAN NOT NULL DEFAULT false;

-- 2. Datenübernahme: Eine Buchung gilt als eingecheckt, wenn mindestens eins ihrer Zimmer abgehakt war
UPDATE "bookings" SET "checkedIn" = true
WHERE "id" IN (SELECT "bookingId" FROM "reservations" WHERE "checkedIn" = true);

-- 3. Alte Spalte an der Reservierung entfernen
ALTER TABLE "reservations" DROP COLUMN "checkedIn";
