import { Hotel, type Prisma } from "../../generated/prisma/client";
import { prisma } from "../../shared/db";
import { logAction } from "../audit-log/audit-log.service";

// Geschäftslogik für Reservierungen. Eine Reservierung = ein Zimmer in einem Zeitraum,
// mit Anzahl der Personen. Sie gehört immer zu einer Buchung (siehe bookings).
// Angelegt werden Reservierungen über die Buchung (POST /bookings bzw. /bookings/:id/reservations).
//
// Grundsatz: Der Service prüft vorher und liefert verständliche Fehler,
// die Datenbank sichert Doppelbuchung, Datumsreihenfolge und Personenzahl zusätzlich ab.

export interface ReservationInput {
    roomId: string;
    arrivalDate: string;   // "JJJJ-MM-TT", z. B. "2027-01-03"
    departureDate: string; // "JJJJ-MM-TT", Abreisetag zählt nicht mehr als belegt
    guestCount: number;    // Personen in diesem Zimmer
}

export interface ReservationFilter {
    from?: string;          // Zeitraum für die Belegungsübersicht, "JJJJ-MM-TT"
    to?: string;
    departureDate?: string; // oder: alle Zimmer, die an diesem Tag frei werden ("Abreisen heute")
    hotel?: string;         // optional: nur ein Hotel (HPJ, HJ2, HJaD)
}

// Eigene Fehlertypen, damit der Controller den passenden Status wählen kann.
export class ReservationValidationError extends Error {} // -> 400
export class ReservationNotFoundError extends Error {}   // -> 404
export class ReservationConflictError extends Error {}   // -> 409 (Zimmer schon belegt)

// Was zu einer Reservierung mitgeladen wird (für Kalender und Detailansicht)
export const reservationInclude = {
    room: { select: { id: true, hotel: true, roomNumber: true, roomType: true } },
    booking: {
        select: {
            id: true,
            notes: true,
            checkedIn: true,
            booker: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
        },
    },
} as const;

type Db = Prisma.TransactionClient | typeof prisma;

// ---------- Hilfsfunktionen (auch vom Booking-Service genutzt) ----------

// "2027-01-03" -> Date. Nur echte Kalenderdaten im Format JJJJ-MM-TT sind erlaubt.
export function parseDate(value: string, label: string): Date {
    const date = new Date(`${value}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
        throw new ReservationValidationError(`${label} ist kein gültiges Datum (JJJJ-MM-TT)`);
    }
    return date;
}

function parseHotel(value: string | undefined): Hotel | undefined {
    if (value === undefined) return undefined;
    const hotels = Object.values(Hotel) as string[];
    if (!hotels.includes(value)) {
        throw new ReservationValidationError(`hotel muss einer dieser Werte sein: ${hotels.join(", ")}`);
    }
    return value as Hotel;
}

// Date -> "2027-01-03", damit das Frontend reine Daten ohne Uhrzeit bekommt
export function formatDate(date: Date): string {
    return date.toISOString().slice(0, 10);
}

export function toResponse<T extends { arrivalDate: Date; departureDate: Date }>(reservation: T) {
    return {
        ...reservation,
        arrivalDate: formatDate(reservation.arrivalDate),
        departureDate: formatDate(reservation.departureDate),
    };
}

// Erkennt den Fehler, den PostgreSQL bei einer Doppelbuchung wirft
// (Exclusion Constraint "reservations_no_overlap", Fehlercode 23P01).
export function isOverlapError(error: unknown): boolean {
    const text = error instanceof Error ? `${error.message} ${JSON.stringify(error)}` : String(error);
    return text.includes("reservations_no_overlap") || text.includes("23P01");
}

export interface CheckedReservation {
    roomId: string;
    arrivalDate: Date;
    departureDate: Date;
    guestCount: number;
}

// Prüft eine Reservierung (Regeln 2, 3 und 4) und gibt sie mit echten Datumswerten zurück.
// Regel 1 (keine Doppelbuchung) prüft die Datenbank beim Speichern.
export async function checkReservation(data: {
    roomId: string; arrivalDate: Date; departureDate: Date; guestCount: number;
}, db: Db = prisma): Promise<CheckedReservation> {
    if (data.departureDate <= data.arrivalDate) {
        throw new ReservationValidationError("Die Abreise muss nach der Anreise liegen");
    }
    if (!Number.isInteger(data.guestCount) || data.guestCount < 1) {
        throw new ReservationValidationError("Es muss mindestens eine Person angegeben werden");
    }

    const room = await db.room.findUnique({ where: { id: data.roomId } });
    if (!room) {
        throw new ReservationValidationError("Zimmer nicht gefunden");
    }
    if (data.guestCount > room.maxOccupancy) {
        throw new ReservationValidationError(
            `Zimmer ${room.hotel} ${room.roomNumber} ist für höchstens ${room.maxOccupancy} Person(en)`,
        );
    }

    return { roomId: data.roomId, arrivalDate: data.arrivalDate, departureDate: data.departureDate, guestCount: data.guestCount };
}

// Wandelt die Eingabe (Datum als Text) in eine geprüfte Reservierung um.
export async function prepareReservation(input: ReservationInput, db: Db = prisma) {
    return checkReservation({
        roomId: input.roomId,
        arrivalDate: parseDate(input.arrivalDate, "Anreise"),
        departureDate: parseDate(input.departureDate, "Abreise"),
        guestCount: input.guestCount,
    }, db);
}

async function findOrThrow(id: string, db: Db = prisma) {
    const reservation = await db.reservation.findUnique({ where: { id }, include: reservationInclude });
    if (!reservation) {
        throw new ReservationNotFoundError("Reservierung nicht gefunden");
    }
    return reservation;
}

// ---------- Use Cases ----------

// Reservierungen im Zeitraum (Belegungsübersicht), jeweils mit Zimmer, Buchung und Bucher
export async function listReservations(filter: ReservationFilter) {
    const hotel = parseHotel(filter.hotel);
    const hotelWhere = hotel ? { room: { hotel } } : {};

    // Abreisen eines Tages: welche Zimmer werden frei und müssen geputzt werden
    if (filter.departureDate !== undefined) {
        const departureDate = parseDate(filter.departureDate, "departureDate");
        const reservations = await prisma.reservation.findMany({
            where: { departureDate, ...hotelWhere },
            include: reservationInclude,
        });
        return reservations.map(toResponse);
    }

    if (!filter.from || !filter.to) {
        throw new ReservationValidationError("Bitte Zeitraum (from und to) oder departureDate angeben");
    }
    const from = parseDate(filter.from, "from");
    const to = parseDate(filter.to, "to");
    if (to <= from) {
        throw new ReservationValidationError("to muss nach from liegen");
    }

    const reservations = await prisma.reservation.findMany({
        // Alles, was sich mit [from, to) überschneidet
        where: { arrivalDate: { lt: to }, departureDate: { gt: from }, ...hotelWhere },
        include: reservationInclude,
        orderBy: { arrivalDate: "asc" },
    });
    return reservations.map(toResponse);
}

// Details einer Reservierung (Klick im Kalender)
export async function getReservation(id: string) {
    return toResponse(await findOrThrow(id));
}

// PATCH: ein Zimmer ändern (Zimmer, Personen; den Zeitraum nur, wenn es das einzige Zimmer der Buchung ist).
// Nur die geschickten Felder ändern sich, geprüft wird das Ergebnis, also die bisherige Reservierung
// zusammen mit den Änderungen.
// Der Check-in-Haken gehört zur Buchung (PATCH /bookings/:id).
export async function updateReservation(id: string, changes: Partial<ReservationInput>, userId: string) {
    const existing = await findOrThrow(id);

    const data = await checkReservation({
        roomId: changes.roomId ?? existing.roomId,
        arrivalDate: changes.arrivalDate !== undefined ? parseDate(changes.arrivalDate, "Anreise") : existing.arrivalDate,
        departureDate: changes.departureDate !== undefined ? parseDate(changes.departureDate, "Abreise") : existing.departureDate,
        guestCount: changes.guestCount ?? existing.guestCount,
    });

    // Regel: Alle Zimmer einer Buchung reisen am selben Tag an und am selben Tag ab.
    // Hat die Buchung weitere Zimmer, darf sich der Zeitraum eines einzelnen Zimmers nicht ändern.
    const datesChanged =
        data.arrivalDate.getTime() !== existing.arrivalDate.getTime() ||
        data.departureDate.getTime() !== existing.departureDate.getTime();
    if (datesChanged) {
        const otherRooms = await prisma.reservation.count({ where: { bookingId: existing.bookingId, id: { not: id } } });
        if (otherRooms > 0) {
            throw new ReservationValidationError(
                "Alle Zimmer einer Buchung reisen am selben Tag an und ab – den Zeitraum bitte für die ganze Buchung ändern (PATCH /bookings/:id)",
            );
        }
    }

    try {
        return await prisma.$transaction(async (tx) => {
            const updated = await tx.reservation.update({ where: { id }, data, include: reservationInclude });
            const after = toResponse(updated);
            await logAction({
                userId, action: "UPDATE", entityType: "RESERVATION", entityId: id,
                before: toResponse(existing), after,
            }, tx);
            return after;
        });
    } catch (error) {
        if (isOverlapError(error)) {
            throw new ReservationConflictError("Zimmer ist in dem Zeitraum schon belegt");
        }
        throw error;
    }
}

// Ein Zimmer aus seiner Buchung entfernen (stornieren).
// War es das letzte Zimmer der Buchung, wird die Buchung mitgelöscht.
// Die Daten wandern als "before" ins Audit-Log, damit sie nachlesbar bleiben.
export async function deleteReservation(id: string, userId: string) {
    const existing = await findOrThrow(id);

    await prisma.$transaction(async (tx) => {
        await tx.reservation.delete({ where: { id } });
        await logAction({ userId, action: "DELETE", entityType: "RESERVATION", entityId: id, before: toResponse(existing) }, tx);

        const remaining = await tx.reservation.count({ where: { bookingId: existing.bookingId } });
        if (remaining === 0) {
            await tx.booking.delete({ where: { id: existing.bookingId } });
            await logAction({
                userId, action: "DELETE", entityType: "BOOKING", entityId: existing.bookingId,
                before: existing.booking,
            }, tx);
        }
    });
}
