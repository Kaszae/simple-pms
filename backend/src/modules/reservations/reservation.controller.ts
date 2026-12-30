import type { Request, Response } from "express";
import * as reservationService from "./reservation.service";
import {
    ReservationConflictError,
    ReservationNotFoundError,
    ReservationValidationError,
} from "./reservation.service";

// Controller: holt die Daten aus der Anfrage, ruft den Service auf und schickt die Antwort.

// Fehler aus dem Service in den passenden HTTP-Status übersetzen.
function handleError(error: unknown, res: Response) {
    if (error instanceof ReservationValidationError) {
        res.status(400).json({ message: error.message });
        return;
    }
    if (error instanceof ReservationNotFoundError) {
        res.status(404).json({ message: error.message });
        return;
    }
    if (error instanceof ReservationConflictError) {
        res.status(409).json({ message: error.message }); // 409 = Konflikt
        return;
    }
    throw error; // alles andere: Express 5 macht daraus Status 500
}

// Liest die erlaubten Felder aus dem Body. Falscher Typ -> Fehlermeldung, fehlendes Feld -> undefined.
function pickReservationFields(body: unknown) {
    const b = (body ?? {}) as Record<string, unknown>;
    const errors: string[] = [];
    const text = (key: string) => {
        if (b[key] === undefined) return undefined;
        if (typeof b[key] !== "string") { errors.push(`${key} muss Text sein`); return undefined; }
        return b[key] as string;
    };

    const fields = {
        guestId: text("guestId"),
        roomId: text("roomId"),
        arrivalDate: text("arrivalDate"),
        departureDate: text("departureDate"),
        guestCount: undefined as number | undefined,
        notes: undefined as string | null | undefined,
    };
    if (b.guestCount !== undefined) {
        if (typeof b.guestCount === "number") fields.guestCount = b.guestCount;
        else errors.push("guestCount muss eine Zahl sein");
    }
    if (b.notes !== undefined) {
        if (b.notes === null || typeof b.notes === "string") fields.notes = b.notes;
        else errors.push("notes muss Text sein");
    }
    return { fields, errors };
}

// GET /api/reservations?from=2027-01-01&to=2027-02-01   oder   ?guestId=...
export async function listReservations(req: Request, res: Response) {
    const query = (key: string) => (typeof req.query[key] === "string" ? (req.query[key] as string) : undefined);
    try {
        const reservations = await reservationService.listReservations({
            from: query("from"),
            to: query("to"),
            guestId: query("guestId"),
        });
        res.json(reservations);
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

// POST /api/reservations
export async function createReservation(req: Request, res: Response) {
    const { fields, errors } = pickReservationFields(req.body);
    const { guestId, roomId, arrivalDate, departureDate, guestCount, notes } = fields;
    if (errors.length > 0 || !guestId || !roomId || !arrivalDate || !departureDate || guestCount === undefined) {
        res.status(400).json({
            message: errors[0] ?? "guestId, roomId, arrivalDate, departureDate und guestCount sind Pflicht",
        });
        return;
    }

    try {
        const reservation = await reservationService.createReservation({
            guestId, roomId, arrivalDate, departureDate, guestCount, notes,
        }, req.user!.userId);
        res.status(201).json(reservation); // 201 = angelegt
    } catch (error) {
        handleError(error, res);
    }
}

// PATCH /api/reservations/:id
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

// DELETE /api/reservations/:id  (stornieren)
export async function deleteReservation(req: Request<{ id: string }>, res: Response) {
    try {
        await reservationService.deleteReservation(req.params.id, req.user!.userId);
        res.status(204).end(); // 204 = erledigt, keine Antwortdaten
    } catch (error) {
        handleError(error, res);
    }
}
