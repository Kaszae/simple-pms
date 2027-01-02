import type { Prisma } from "../../generated/prisma/client";
import { prisma } from "../../shared/db";
import { logAction } from "../audit-log/audit-log.service";
import {
    type CheckedReservation,
    type ReservationInput,
    formatDate,
    checkReservation,
    isOverlapError,
    parseDate,
    prepareReservation,
    ReservationConflictError,
} from "../reservations/reservation.service";
import { Hotel } from "../../generated/prisma/client";

// Geschäftslogik für Buchungen. Eine Buchung ist die Klammer um eine oder mehrere
// Reservierungen (eine pro Zimmer). Sie hat einen Bucher (Guest), Bemerkungen und den Check-in-Haken.
// Regel: Alle Zimmer einer Buchung reisen am selben Tag an und am selben Tag ab.

export interface BookingInput {
    bookerId: string;
    notes?: string | null;
    rooms: ReservationInput[]; // mindestens ein Zimmer
}

export interface BookingChanges {
    bookerId?: string;
    notes?: string | null;
    checkedIn?: boolean;
    arrivalDate?: string;   // Zeitraum der ganzen Buchung: gilt für alle Zimmer
    departureDate?: string;
    roomChanges?: RoomChange[]; // zusammen mit dem Zeitraum: Zimmer, die dann belegt sind, gegen freie tauschen
}

export interface RoomChange {
    reservationId: string; // welches Zimmer der Buchung ...
    roomId: string;        // ... bekommt welches neue Zimmer
}

export interface BookingFilter {
    bookerId?: string;
    arrivalDate?: string; // z. B. "Anreisen heute"
    hotel?: string;       // nur Buchungen mit mindestens einem Zimmer in diesem Hotel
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

// Datumswerte als "JJJJ-MM-TT" ausgeben. Anreise und Abreise der Buchung werden aus den Zimmern
// abgeleitet (alle Zimmer reisen am selben Tag an und ab) und nicht doppelt gespeichert.
// Als Abreise gilt die späteste – ältere Buchungen können noch verschiedene Abreisen haben.
function toResponse(booking: BookingWithDetails) {
    const first = booking.reservations[0];
    const departure = booking.reservations.reduce<Date | null>(
        (latest, r) => (latest === null || r.departureDate > latest ? r.departureDate : latest),
        null,
    );
    return {
        ...booking,
        arrivalDate: first ? formatDate(first.arrivalDate) : null,
        departureDate: departure ? formatDate(departure) : null,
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

// Regel: Alle Zimmer einer Buchung reisen am selben Tag an und am selben Tag ab.
function checkSameDates(rooms: CheckedReservation[]) {
    const [first] = rooms;
    if (!first) return;
    if (rooms.some((r) => r.arrivalDate.getTime() !== first.arrivalDate.getTime())) {
        throw new BookingValidationError("Alle Zimmer einer Buchung müssen am selben Tag anreisen");
    }
    if (rooms.some((r) => r.departureDate.getTime() !== first.departureDate.getTime())) {
        throw new BookingValidationError("Alle Zimmer einer Buchung müssen am selben Tag abreisen");
    }
}

// Lehnt PostgreSQL wegen Doppelbuchung ab, herausfinden, welche Zimmer belegt sind (für eine klare Meldung).
// Beim Verschieben einer bestehenden Reservierung (id gesetzt) zählt sie selbst nicht als Konflikt.
type RoomToSave = CheckedReservation & { id?: string };

async function conflictMessage(rooms: RoomToSave[]) {
    const taken: string[] = [];
    for (const r of rooms) {
        const clash = await prisma.reservation.findFirst({
            where: {
                roomId: r.roomId,
                arrivalDate: { lt: r.departureDate },
                departureDate: { gt: r.arrivalDate },
                ...(r.id ? { id: { not: r.id } } : {}),
            },
            include: { room: true },
        });
        if (clash) taken.push(`${clash.room.hotel} ${clash.room.roomNumber}`);
    }
    return taken.length > 0
        ? `Schon belegt in dem Zeitraum: ${[...new Set(taken)].join(", ")}`
        : "Zimmer ist in dem Zeitraum schon belegt";
}

async function saveOrConflict<T>(rooms: RoomToSave[], save: () => Promise<T>): Promise<T> {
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
    checkSameDates(rooms);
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
    const booking = await findOrThrow(bookingId);
    const room = await prepareReservation(input);

    // Das neue Zimmer muss am selben Tag an- und abreisen wie die übrigen Zimmer der Buchung
    const stay = toResponse(booking);
    if (stay.arrivalDate && stay.arrivalDate !== formatDate(room.arrivalDate)) {
        throw new BookingValidationError(`Alle Zimmer einer Buchung müssen am selben Tag anreisen (hier: ${stay.arrivalDate})`);
    }
    if (stay.departureDate && stay.departureDate !== formatDate(room.departureDate)) {
        throw new BookingValidationError(`Alle Zimmer einer Buchung müssen am selben Tag abreisen (hier: ${stay.departureDate})`);
    }

    return saveOrConflict([room], () =>
        prisma.$transaction(async (tx) => {
            // Zimmer und Bucher mitladen, damit im Audit-Log lesbar steht, was hinzugekommen ist
            const reservation = await tx.reservation.create({
                data: { ...room, bookingId },
                include: {
                    room: { select: { id: true, hotel: true, roomNumber: true, roomType: true } },
                    booking: { select: { booker: { select: { firstName: true, lastName: true } } } },
                },
            });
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

// Buchungen eines Buchers (Autocomplete) und/oder mit einem bestimmten Anreisetag ("Anreisen heute"),
// optional nur für ein Hotel.
export async function listBookings(filter: BookingFilter) {
    if (!filter.bookerId && !filter.arrivalDate) {
        throw new BookingValidationError("Bitte bookerId oder arrivalDate angeben");
    }
    let hotel: Hotel | undefined;
    if (filter.hotel !== undefined) {
        if (!(Object.values(Hotel) as string[]).includes(filter.hotel)) {
            throw new BookingValidationError(`hotel muss einer dieser Werte sein: ${Object.values(Hotel).join(", ")}`);
        }
        hotel = filter.hotel as Hotel;
    }

    const conditions: Prisma.BookingWhereInput[] = [];
    if (filter.bookerId) conditions.push({ bookerId: filter.bookerId });
    if (filter.arrivalDate) {
        conditions.push({ reservations: { some: { arrivalDate: parseDate(filter.arrivalDate, "arrivalDate") } } });
    }
    if (hotel) conditions.push({ reservations: { some: { room: { hotel } } } });

    const bookings = await prisma.booking.findMany({ where: { AND: conditions }, include: bookingInclude });
    // nach der frühesten Anreise sortieren
    return bookings
        .map(toResponse)
        .sort((a, b) => (a.arrivalDate ?? "").localeCompare(b.arrivalDate ?? ""));
}

// Bucher, Bemerkungen, Check-in-Haken oder Zeitraum (Anreise, Abreise) der ganzen Buchung ändern.
// Beim Zeitraum können gleich Zimmer mitgetauscht werden (roomChanges) – alles in einer Transaktion.
export async function updateBooking(id: string, changes: BookingChanges, userId: string) {
    const existing = await findOrThrow(id);
    if (changes.bookerId !== undefined) {
        await checkBooker(changes.bookerId);
    }

    // Zimmertausch: welche Reservierung bekommt welches neue Zimmer?
    const newRoomFor = new Map<string, string>();
    for (const c of changes.roomChanges ?? []) {
        if (!existing.reservations.some((r) => r.id === c.reservationId)) {
            throw new BookingValidationError("Zimmertausch: Dieses Zimmer gehört nicht zur Buchung");
        }
        newRoomFor.set(c.reservationId, c.roomId);
    }

    // Neuer Zeitraum und/oder neue Zimmer: Was nicht mitgeschickt wird, bleibt. Jedes Zimmer wird neu geprüft.
    const movedRooms: Required<RoomToSave>[] = [];
    if (changes.arrivalDate !== undefined || changes.departureDate !== undefined || newRoomFor.size > 0) {
        const arrivalDate = changes.arrivalDate !== undefined ? parseDate(changes.arrivalDate, "Anreise") : undefined;
        const departureDate = changes.departureDate !== undefined ? parseDate(changes.departureDate, "Abreise") : undefined;
        for (const r of existing.reservations) {
            const checked = await checkReservation({
                roomId: newRoomFor.get(r.id) ?? r.roomId, // prüft auch: passen die Personen ins neue Zimmer?
                arrivalDate: arrivalDate ?? r.arrivalDate,
                departureDate: departureDate ?? r.departureDate,
                guestCount: r.guestCount,
            });
            movedRooms.push({ ...checked, id: r.id });
        }
        checkNoOverlapWithinBooking(movedRooms); // kein Zimmer doppelt in der Buchung
    }

    return saveOrConflict(movedRooms, () =>
        prisma.$transaction(async (tx) => {
            for (const r of movedRooms) {
                await tx.reservation.update({
                    where: { id: r.id },
                    data: { roomId: r.roomId, arrivalDate: r.arrivalDate, departureDate: r.departureDate },
                });
            }
            const updated = await tx.booking.update({
                where: { id },
                data: {
                    bookerId: changes.bookerId ?? existing.bookerId,
                    notes: changes.notes !== undefined ? changes.notes?.trim() || null : existing.notes,
                    checkedIn: changes.checkedIn ?? existing.checkedIn,
                },
                include: bookingInclude,
            });
            const after = toResponse(updated);
            await logAction({ userId, action: "UPDATE", entityType: "BOOKING", entityId: id, before: toResponse(existing), after }, tx);
            return after;
        }),
    );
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
