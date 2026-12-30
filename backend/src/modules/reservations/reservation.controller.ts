import type { Request, Response } from "express";
import * as reservationService from "./reservation.service";
import {
    ReservationConflictError,
    ReservationNotFoundError,
    ReservationValidationError,
} from "./reservation.service";

// Controller: holt die Daten aus der Anfrage, ruft den Service auf und schickt die Antwort.
// Neue Reservierungen entstehen über Buchungen (siehe bookings).

// Fehler aus dem Service in den passenden HTTP-Status übersetzen.
export function handleReservationError(error: unknown, res: Response): boolean {
    if (error instanceof ReservationValidationError) {
        res.status(400).json({ message: error.message });
        return true;
    }
    if (error instanceof ReservationNotFoundError) {
        res.status(404).json({ message: error.message });
        return true;
    }
    if (error instanceof ReservationConflictError) {
        res.status(409).json({ message: error.message }); // 409 = Konflikt
        return true;
    }
    return false;
}

function handleError(error: unknown, res: Response) {
    if (!handleReservationError(error, res)) {
        throw error; // alles andere: Express 5 macht daraus Status 500
    }
}

// Liest die Felder eines Zimmers aus einem Objekt. Falscher Typ -> Fehlermeldung, fehlendes Feld -> undefined.
export function pickReservationFields(body: unknown) {
    const b = (body ?? {}) as Record<string, unknown>;
    const errors: string[] = [];
    const text = (key: string) => {
        if (b[key] === undefined) return undefined;
        if (typeof b[key] !== "string") { errors.push(`${key} muss Text sein`); return undefined; }
        return b[key] as string;
    };

    const fields = {
        roomId: text("roomId"),
        arrivalDate: text("arrivalDate"),
        departureDate: text("departureDate"),
        guestCount: undefined as number | undefined,
        checkedIn: undefined as boolean | undefined, // nur beim Ändern (PATCH) relevant
    };
    if (b.guestCount !== undefined) {
        if (typeof b.guestCount === "number") fields.guestCount = b.guestCount;
        else errors.push("guestCount muss eine Zahl sein");
    }
    if (b.checkedIn !== undefined) {
        if (typeof b.checkedIn === "boolean") fields.checkedIn = b.checkedIn;
        else errors.push("checkedIn muss true oder false sein");
    }
    return { fields, errors };
}

// GET /api/reservations?from=2027-06-01&to=2027-07-01
export async function listReservations(req: Request, res: Response) {
    const query = (key: string) => (typeof req.query[key] === "string" ? (req.query[key] as string) : undefined);
    try {
        res.json(await reservationService.listReservations({ from: query("from"), to: query("to") }));
    } catch (error) {
        handleError(error, res);
    }
}

// GET /api/reservations/:id
export async function getReservation(req: Request<{ id: string }>, res: Response) {
    try {
        res.json(await reservationService.getReservation(req.params.id));
    } catch (error) {
        handleError(error, res);
    }
}

// PATCH /api/reservations/:id   z. B. { "checkedIn": true } zum Abhaken
export async function updateReservation(req: Request<{ id: string }>, res: Response) {
    const { fields, errors } = pickReservationFields(req.body);
    if (errors.length > 0) {
        res.status(400).json({ message: errors[0] });
        return;
    }
    // undefined-Felder rauswerfen, damit sie die bisherigen Werte nicht überschreiben
    const changes = Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined));

    try {
        res.json(await reservationService.updateReservation(req.params.id, changes, req.user!.userId));
    } catch (error) {
        handleError(error, res);
    }
}

// DELETE /api/reservations/:id  (ein Zimmer stornieren; letztes Zimmer -> Buchung weg)
export async function deleteReservation(req: Request<{ id: string }>, res: Response) {
    try {
        await reservationService.deleteReservation(req.params.id, req.user!.userId);
        res.status(204).end(); // 204 = erledigt, keine Antwortdaten
    } catch (error) {
        handleError(error, res);
    }
}
