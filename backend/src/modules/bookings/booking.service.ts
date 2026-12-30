import type { Prisma } from "../../generated/prisma/client";
import { prisma } from "../../shared/db";
import { logAction } from "../audit-log/audit-log.service";
import {
    type CheckedReservation,
    type ReservationInput,
    formatDate,
    isOverlapError,
    prepareReservation,
    ReservationConflictError,
} from "../reservations/reservation.service";

// Geschäftslogik für Buchungen. Eine Buchung ist die Klammer um eine oder mehrere
// Reservierungen (eine pro Zimmer). Sie hat einen Bucher (Guest) und Bemerkungen.

export interface BookingInput {
    bookerId: string;
    notes?: string | null;
    rooms: ReservationInput[]; // mindestens ein Zimmer
}

export class BookingValidationError extends Error {} // -> 400
export class BookingNotFoundError extends Error {}   // -> 404

const MAX_ROOMS = 20; // Schutz gegen versehentlich riesige Anfragen

// Was zu einer Buchung mitgeladen wird
const bookingInclude = {
    booker: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
    reservations: {
        include: { room: { select: { id: true, hotel: true, roomNumber: true, roomType: true } } },
        orderBy: { arrivalDate: "asc" },
    },
} as const satisfies Prisma.BookingInclude;

type BookingWithDetails = Prisma.BookingGetPayload<{ include: typeof bookingInclude }>;

// Datumswerte der Reservierungen als "JJJJ-MM-TT" ausgeben
function toResponse(booking: BookingWithDetails) {
    return {
        ...booking,
        reservations: booking.reservations.map((r) => ({
            ...r,
            arrivalDate: formatDate(r.arrivalDate),
            departureDate: formatDate(r.departureDate),
        })),
    };
}

async function findOrThrow(id: string) {
    const booking = await prisma.booking.findUnique({ where: { id }, include: bookingInclude });
    if (!booking) {
        throw new BookingNotFoundError("Buchung nicht gefunden");
    }
    return booking;
}

async function checkBooker(bookerId: string) {
    const booker = await prisma.guest.findUnique({ where: { id: bookerId } });
    if (!booker) {
        throw new BookingValidationError("Bucher nicht gefunden");
    }
}

// Dasselbe Zimmer zweimal in einer Buchung mit überschneidendem Zeitraum? Gleich verständlich ablehnen.
function checkNoOverlapWithinBooking(rooms: CheckedReservation[]) {
    for (let i = 0; i < rooms.length; i++) {
        for (let j = i + 1; j < rooms.length; j++) {
            const a = rooms[i], b = rooms[j];
            if (a.roomId === b.roomId && a.arrivalDate < b.departureDate && b.arrivalDate < a.departureDate) {
                throw new BookingValidationError("Ein Zimmer ist in dieser Buchung doppelt im selben Zeitraum");
            }
        }
    }
}

// Lehnt PostgreSQL wegen Doppelbuchung ab, herausfinden, welche Zimmer belegt sind (für eine klare Meldung).
async function conflictMessage(rooms: CheckedReservation[]) {
    const taken: string[] = [];
    for (const r of rooms) {
        const clash = await prisma.reservation.findFirst({
            where: { roomId: r.roomId, arrivalDate: { lt: r.departureDate }, departureDate: { gt: r.arrivalDate } },
            include: { room: true },
        });
        if (clash) taken.push(`${clash.room.hotel} ${clash.room.roomNumber}`);
    }
    return taken.length > 0
        ? `Schon belegt in dem Zeitraum: ${[...new Set(taken)].join(", ")}`
        : "Zimmer ist in dem Zeitraum schon belegt";
}

async function saveOrConflict<T>(rooms: CheckedReservation[], save: () => Promise<T>): Promise<T> {
    try {
        return await save();
    } catch (error) {
        if (isOverlapError(error)) {
            throw new ReservationConflictError(await conflictMessage(rooms));
        }
        throw error;
    }
}

// ---------- Use Cases ----------

// Buchung mit einem oder mehreren Zimmern anlegen – alle Zimmer oder keins (Transaktion)
export async function createBooking(input: BookingInput, userId: string) {
    if (!Array.isArray(input.rooms) || input.rooms.length === 0) {
        throw new BookingValidationError("Eine Buchung braucht mindestens ein Zimmer");
    }
    if (input.rooms.length > MAX_ROOMS) {
        throw new BookingValidationError(`Höchstens ${MAX_ROOMS} Zimmer pro Buchung`);
    }
    await checkBooker(input.bookerId);

    // Jedes Zimmer einzeln prüfen (Datum, Personen, maximale Belegung)
    const rooms: CheckedReservation[] = [];
    for (const room of input.rooms) {
        rooms.push(await prepareReservation(room));
    }
    checkNoOverlapWithinBooking(rooms);

    return saveOrConflict(rooms, () =>
        prisma.$transaction(async (tx) => {
            const created = await tx.booking.create({
                data: {
                    bookerId: input.bookerId,
                    notes: input.notes?.trim() || null,
                    reservations: { create: rooms },
                },
                include: bookingInclude,
            });
            const after = toResponse(created);
            await logAction({ userId, action: "CREATE", entityType: "BOOKING", entityId: created.id, after }, tx);
            return after;
        }),
    );
}

// Ein weiteres Zimmer zu einer bestehenden Buchung hinzufügen
export async function addReservation(bookingId: string, input: ReservationInput, userId: string) {
    await findOrThrow(bookingId);
    const room = await prepareReservation(input);

    return saveOrConflict([room], () =>
        prisma.$transaction(async (tx) => {
            const reservation = await tx.reservation.create({ data: { ...room, bookingId } });
            await logAction({
                userId, action: "CREATE", entityType: "RESERVATION", entityId: reservation.id,
                after: { ...reservation, arrivalDate: formatDate(reservation.arrivalDate), departureDate: formatDate(reservation.departureDate) },
            }, tx);
            const booking = await tx.booking.findUniqueOrThrow({ where: { id: bookingId }, include: bookingInclude });
            return toResponse(booking);
        }),
    );
}

export async function getBooking(id: string) {
    return toResponse(await findOrThrow(id));
}

// Alle Buchungen eines Buchers (z. B. nach Auswahl im Autocomplete)
export async function listBookings(filter: { bookerId?: string }) {
    if (!filter.bookerId) {
        throw new BookingValidationError("Bitte bookerId angeben");
    }
    const bookings = await prisma.booking.findMany({ where: { bookerId: filter.bookerId }, include: bookingInclude });
    // nach der frühesten Anreise sortieren
    return bookings
        .map(toResponse)
        .sort((a, b) => (a.reservations[0]?.arrivalDate ?? "").localeCompare(b.reservations[0]?.arrivalDate ?? ""));
}

// Bucher oder Bemerkungen ändern
export async function updateBooking(id: string, changes: { bookerId?: string; notes?: string | null }, userId: string) {
    const existing = await findOrThrow(id);
    if (changes.bookerId !== undefined) {
        await checkBooker(changes.bookerId);
    }

    return prisma.$transaction(async (tx) => {
        const updated = await tx.booking.update({
            where: { id },
            data: {
                bookerId: changes.bookerId ?? existing.bookerId,
                notes: changes.notes !== undefined ? changes.notes?.trim() || null : existing.notes,
            },
            include: bookingInclude,
        });
        const after = toResponse(updated);
        await logAction({ userId, action: "UPDATE", entityType: "BOOKING", entityId: id, before: toResponse(existing), after }, tx);
        return after;
    });
}

// Ganze Buchung stornieren. Die Reservierungen löscht die Datenbank mit (onDelete: Cascade).
// Die komplette Buchung wandert als "before" ins Audit-Log.
export async function deleteBooking(id: string, userId: string) {
    const existing = await findOrThrow(id);

    await prisma.$transaction(async (tx) => {
        await tx.booking.delete({ where: { id } });
        await logAction({ userId, action: "DELETE", entityType: "BOOKING", entityId: id, before: toResponse(existing) }, tx);
    });
}
