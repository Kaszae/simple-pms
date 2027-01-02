import type { Request, Response } from "express";
import * as bookingService from "./booking.service";
import { BookingNotFoundError, BookingValidationError, type RoomChange } from "./booking.service";
import { handleReservationError, pickReservationFields } from "../reservations/reservation.controller";

// Controller: holt die Daten aus der Anfrage, ruft den Service auf und schickt die Antwort.

function handleError(error: unknown, res: Response) {
    if (error instanceof BookingValidationError) {
        res.status(400).json({ message: error.message });
        return;
    }
    if (error instanceof BookingNotFoundError) {
        res.status(404).json({ message: error.message });
        return;
    }
    // Fehler einzelner Zimmer (Datum, Belegung, Doppelbuchung) kommen aus dem Reservierungs-Service
    if (handleReservationError(error, res)) {
        return;
    }
    throw error; // alles andere: Express 5 macht daraus Status 500
}

// Liest den optionalen Zimmertausch: eine Liste aus { reservationId, roomId } (beides Text)
function readRoomChanges(value: unknown): { roomChanges?: RoomChange[]; error?: string } {
    if (value === undefined) return {};
    const isChange = (c: unknown): c is RoomChange =>
        typeof c === "object" && c !== null &&
        typeof (c as RoomChange).reservationId === "string" && typeof (c as RoomChange).roomId === "string";
    if (!Array.isArray(value) || !value.every(isChange)) {
        return { error: "roomChanges muss eine Liste aus { reservationId, roomId } sein" };
    }
    return { roomChanges: value.map((c) => ({ reservationId: c.reservationId, roomId: c.roomId })) };
}

// Liest ein Zimmer aus dem Body und prüft, dass alle Pflichtfelder da sind.
function readRoom(value: unknown, label: string) {
    const { fields, errors } = pickReservationFields(value);
    const { roomId, arrivalDate, departureDate, guestCount } = fields;
    if (errors.length > 0) return { error: `${label}: ${errors[0]}` };
    if (!roomId || !arrivalDate || !departureDate || guestCount === undefined) {
        return { error: `${label}: roomId, arrivalDate, departureDate und guestCount sind Pflicht` };
    }
    return { room: { roomId, arrivalDate, departureDate, guestCount } };
}

function readNotes(value: unknown): { notes?: string | null; error?: string } {
    if (value === undefined) return {};
    if (value === null || typeof value === "string") return { notes: value };
    return { error: "notes muss Text sein" };
}

// POST /api/bookings
// { "bookerId": "...", "notes": "...", "rooms": [ { "roomId", "arrivalDate", "departureDate", "guestCount" }, ... ] }
export async function createBooking(req: Request, res: Response) {
    const body = (req.body ?? {}) as Record<string, unknown>;
    if (typeof body.bookerId !== "string") {
        res.status(400).json({ message: "bookerId ist Pflicht" });
        return;
    }
    if (!Array.isArray(body.rooms) || body.rooms.length === 0) {
        res.status(400).json({ message: "rooms muss eine Liste mit mindestens einem Zimmer sein" });
        return;
    }
    const notes = readNotes(body.notes);
    if (notes.error) {
        res.status(400).json({ message: notes.error });
        return;
    }

    const rooms = [];
    for (const [i, value] of body.rooms.entries()) {
        const result = readRoom(value, `Zimmer ${i + 1}`);
        if (result.error) {
            res.status(400).json({ message: result.error });
            return;
        }
        rooms.push(result.room!);
    }

    try {
        const booking = await bookingService.createBooking({ bookerId: body.bookerId, notes: notes.notes, rooms }, req.user!.userId);
        res.status(201).json(booking); // 201 = angelegt
    } catch (error) {
        handleError(error, res);
    }
}

// POST /api/bookings/:id/reservations  (ein Zimmer hinzufügen)
export async function addReservation(req: Request<{ id: string }>, res: Response) {
    const result = readRoom(req.body, "Zimmer");
    if (result.error) {
        res.status(400).json({ message: result.error });
        return;
    }
    try {
        res.status(201).json(await bookingService.addReservation(req.params.id, result.room!, req.user!.userId));
    } catch (error) {
        handleError(error, res);
    }
}

// GET /api/bookings?bookerId=...   oder   ?arrivalDate=2027-06-01&hotel=HPJ  ("Anreisen heute")
export async function listBookings(req: Request, res: Response) {
    const query = (key: string) => (typeof req.query[key] === "string" ? (req.query[key] as string) : undefined);
    try {
        res.json(await bookingService.listBookings({
            bookerId: query("bookerId"),
            arrivalDate: query("arrivalDate"),
            hotel: query("hotel"),
        }));
    } catch (error) {
        handleError(error, res);
    }
}

// GET /api/bookings/:id
export async function getBooking(req: Request<{ id: string }>, res: Response) {
    try {
        res.json(await bookingService.getBooking(req.params.id));
    } catch (error) {
        handleError(error, res);
    }
}

// PATCH /api/bookings/:id
// { "bookerId"?: "...", "notes"?: "...", "checkedIn"?: true, "arrivalDate"?: "2027-06-02", "departureDate"?: "2027-06-05" }
// arrivalDate/departureDate ändern den Zeitraum aller Zimmer der Buchung,
// dazu optional "roomChanges": [{ "reservationId": "...", "roomId": "..." }] (Zimmer gleich mittauschen)
export async function updateBooking(req: Request<{ id: string }>, res: Response) {
    const body = (req.body ?? {}) as Record<string, unknown>;
    if (body.bookerId !== undefined && typeof body.bookerId !== "string") {
        res.status(400).json({ message: "bookerId muss Text sein" });
        return;
    }
    if (body.checkedIn !== undefined && typeof body.checkedIn !== "boolean") {
        res.status(400).json({ message: "checkedIn muss true oder false sein" });
        return;
    }
    for (const key of ["arrivalDate", "departureDate"]) {
        if (body[key] !== undefined && typeof body[key] !== "string") {
            res.status(400).json({ message: `${key} muss Text sein (JJJJ-MM-TT)` });
            return;
        }
    }
    const roomChanges = readRoomChanges(body.roomChanges);
    if (roomChanges.error) {
        res.status(400).json({ message: roomChanges.error });
        return;
    }
    const notes = readNotes(body.notes);
    if (notes.error) {
        res.status(400).json({ message: notes.error });
        return;
    }
    try {
        res.json(await bookingService.updateBooking(
            req.params.id,
            {
                bookerId: body.bookerId as string | undefined,
                notes: notes.notes,
                checkedIn: body.checkedIn as boolean | undefined,
                arrivalDate: body.arrivalDate as string | undefined,
                departureDate: body.departureDate as string | undefined,
                roomChanges: roomChanges.roomChanges,
            },
            req.user!.userId,
        ));
    } catch (error) {
        handleError(error, res);
    }
}

// DELETE /api/bookings/:id  (ganze Buchung stornieren)
export async function deleteBooking(req: Request<{ id: string }>, res: Response) {
    try {
        await bookingService.deleteBooking(req.params.id, req.user!.userId);
        res.status(204).end();
    } catch (error) {
        handleError(error, res);
    }
}
