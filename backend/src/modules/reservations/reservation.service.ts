import { prisma } from "../../shared/db";
import { logAction } from "../audit-log/audit-log.service";

// Geschäftslogik für Reservierungen.
// Grundsatz: Der Service prüft vorher und liefert verständliche Fehler,
// die Datenbank sichert Doppelbuchung, Datumsreihenfolge und Personenzahl zusätzlich ab.

export interface ReservationInput {
    guestId: string;
    roomId: string;
    arrivalDate: string;   // "JJJJ-MM-TT", z. B. "2027-01-03"
    departureDate: string; // "JJJJ-MM-TT", Abreisetag zählt nicht mehr als belegt
    guestCount: number;
    notes?: string | null;
}

export interface ReservationFilter {
    from?: string;    // Zeitraum für die Belegungsübersicht, "JJJJ-MM-TT"
    to?: string;
    guestId?: string; // alle Reservierungen eines Gastes
}

// Eigene Fehlertypen, damit der Controller den passenden Status wählen kann.
export class ReservationValidationError extends Error {} // -> 400
export class ReservationNotFoundError extends Error {}   // -> 404
export class ReservationConflictError extends Error {}   // -> 409 (Zimmer schon belegt)

// Was zu einer Reservierung mitgeladen wird (für Kalender und Detailansicht)
const withGuestAndRoom = {
    guest: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
    room: { select: { id: true, hotel: true, roomNumber: true, roomType: true } },
} as const;

// ---------- Hilfsfunktionen ----------

// "2027-01-03" -> Date. Nur echte Kalenderdaten im Format JJJJ-MM-TT sind erlaubt.
function parseDate(value: string, label: string): Date {
    const date = new Date(`${value}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
        throw new ReservationValidationError(`${label} ist kein gültiges Datum (JJJJ-MM-TT)`);
    }
    return date;
}

// Date -> "2027-01-03", damit das Frontend reine Daten ohne Uhrzeit bekommt
function formatDate(date: Date): string {
    return date.toISOString().slice(0, 10);
}

function toResponse<T extends { arrivalDate: Date; departureDate: Date }>(reservation: T) {
    return {
        ...reservation,
        arrivalDate: formatDate(reservation.arrivalDate),
        departureDate: formatDate(reservation.departureDate),
    };
}

// Erkennt den Fehler, den PostgreSQL bei einer Doppelbuchung wirft
// (Exclusion Constraint "reservations_no_overlap", Fehlercode 23P01).
function isOverlapError(error: unknown): boolean {
    const text = error instanceof Error ? `${error.message} ${JSON.stringify(error)}` : String(error);
    return text.includes("reservations_no_overlap") || text.includes("23P01");
}

// Prüft eine vollständige Reservierung (für Anlegen und Ändern gleich).
async function validate(data: {
    guestId: string; roomId: string; arrivalDate: Date; departureDate: Date; guestCount: number;
}) {
    // Regeln 2 und 3
    if (data.departureDate <= data.arrivalDate) {
        throw new ReservationValidationError("Die Abreise muss nach der Anreise liegen");
    }
    if (!Number.isInteger(data.guestCount) || data.guestCount < 1) {
        throw new ReservationValidationError("Es muss mindestens eine Person angegeben werden");
    }

    // Gibt es Gast und Zimmer?
    const guest = await prisma.guest.findUnique({ where: { id: data.guestId } });
    if (!guest) {
        throw new ReservationValidationError("Gast nicht gefunden");
    }
    const room = await prisma.room.findUnique({ where: { id: data.roomId } });
    if (!room) {
        throw new ReservationValidationError("Zimmer nicht gefunden");
    }

    // Regel 4: passen so viele Personen ins Zimmer?
    if (data.guestCount > room.maxOccupancy) {
        throw new ReservationValidationError(
            `Zimmer ${room.roomNumber} ist für höchstens ${room.maxOccupancy} Person(en)`,
        );
    }
}

// Speichern mit Übersetzung des Doppelbuchungs-Fehlers (Regel 1)
async function saveOrConflict<T>(save: () => Promise<T>): Promise<T> {
    try {
        return await save();
    } catch (error) {
        if (isOverlapError(error)) {
            throw new ReservationConflictError("Zimmer ist in dem Zeitraum schon belegt");
        }
        throw error;
    }
}

async function findOrThrow(id: string) {
    const reservation = await prisma.reservation.findUnique({ where: { id } });
    if (!reservation) {
        throw new ReservationNotFoundError("Reservierung nicht gefunden");
    }
    return reservation;
}

// ---------- Use Cases ----------

// Reservierungen im Zeitraum (Belegungsübersicht) und/oder eines Gastes
export async function listReservations(filter: ReservationFilter) {
    const hasPeriod = filter.from !== undefined || filter.to !== undefined;
    if (!hasPeriod && !filter.guestId) {
        throw new ReservationValidationError("Bitte Zeitraum (from und to) oder guestId angeben");
    }

    const where: { guestId?: string; arrivalDate?: { lt: Date }; departureDate?: { gt: Date } } = {};

    if (hasPeriod) {
        if (!filter.from || !filter.to) {
            throw new ReservationValidationError("Für den Zeitraum werden from und to gebraucht");
        }
        const from = parseDate(filter.from, "from");
        const to = parseDate(filter.to, "to");
        if (to <= from) {
            throw new ReservationValidationError("to muss nach from liegen");
        }
        // Alles, was sich mit [from, to) überschneidet
        where.arrivalDate = { lt: to };
        where.departureDate = { gt: from };
    }
    if (filter.guestId) {
        where.guestId = filter.guestId;
    }

    const reservations = await prisma.reservation.findMany({
        where,
        include: withGuestAndRoom,
        orderBy: { arrivalDate: "asc" },
    });
    return reservations.map(toResponse);
}

// Details einer Reservierung (Klick im Kalender)
export async function getReservation(id: string) {
    const reservation = await prisma.reservation.findUnique({ where: { id }, include: withGuestAndRoom });
    if (!reservation) {
        throw new ReservationNotFoundError("Reservierung nicht gefunden");
    }
    return toResponse(reservation);
}

// userId = wer die Änderung macht (für das Audit-Log)
export async function createReservation(input: ReservationInput, userId: string) {
    const data = {
        guestId: input.guestId,
        roomId: input.roomId,
        arrivalDate: parseDate(input.arrivalDate, "Anreise"),
        departureDate: parseDate(input.departureDate, "Abreise"),
        guestCount: input.guestCount,
        notes: input.notes?.trim() || null,
    };
    await validate(data);

    // Speichern und Log-Eintrag in einer Transaktion: beides oder nichts
    const reservation = await saveOrConflict(() =>
        prisma.$transaction(async (tx) => {
            const created = await tx.reservation.create({ data, include: withGuestAndRoom });
            const after = toResponse(created);
            await logAction({ userId, action: "CREATE", entityType: "RESERVATION", entityId: created.id, after }, tx);
            return after;
        }),
    );
    return reservation;
}

// PATCH: nur die geschickten Felder ändern. Geprüft wird das Ergebnis,
// also die bisherige Reservierung zusammen mit den Änderungen.
export async function updateReservation(id: string, changes: Partial<ReservationInput>, userId: string) {
    const existing = await findOrThrow(id);

    const data = {
        guestId: changes.guestId ?? existing.guestId,
        roomId: changes.roomId ?? existing.roomId,
        arrivalDate: changes.arrivalDate !== undefined ? parseDate(changes.arrivalDate, "Anreise") : existing.arrivalDate,
        departureDate: changes.departureDate !== undefined ? parseDate(changes.departureDate, "Abreise") : existing.departureDate,
        guestCount: changes.guestCount ?? existing.guestCount,
        notes: changes.notes !== undefined ? changes.notes?.trim() || null : existing.notes,
    };
    await validate(data);

    // Die Datenbank prüft die Überschneidung auch beim Ändern (die eigene Reservierung zählt dabei nicht mit)
    const reservation = await saveOrConflict(() =>
        prisma.$transaction(async (tx) => {
            const updated = await tx.reservation.update({ where: { id }, data, include: withGuestAndRoom });
            const after = toResponse(updated);
            await logAction({
                userId, action: "UPDATE", entityType: "RESERVATION", entityId: id,
                before: toResponse(existing), after,
            }, tx);
            return after;
        }),
    );
    return reservation;
}

// Stornieren = löschen (so festgelegt, siehe "Nicht im Scope")
// Die komplette Reservierung (mit Gast und Zimmer) wandert als "before" ins Audit-Log,
// damit sie nach dem Löschen noch nachlesbar ist.
export async function deleteReservation(id: string, userId: string) {
    const existing = await getReservation(id); // wirft 404, wenn es sie nicht gibt

    await prisma.$transaction(async (tx) => {
        await tx.reservation.delete({ where: { id } });
        await logAction({ userId, action: "DELETE", entityType: "RESERVATION", entityId: id, before: existing }, tx);
    });
}
