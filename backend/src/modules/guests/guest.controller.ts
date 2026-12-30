import type { Request, Response } from "express";
import * as guestService from "./guest.service";
import { GuestNotFoundError, GuestValidationError } from "./guest.service";

// Controller: holt die Daten aus der Anfrage, ruft den Service auf und schickt die Antwort.

// Nur diese Felder werden aus dem Body übernommen, alles andere wird ignoriert.
function pickGuestFields(body: unknown) {
    const { firstName, lastName, email, phone } = (body ?? {}) as Record<string, unknown>;
    const asText = (value: unknown) => (typeof value === "string" ? value : undefined);
    return {
        firstName: asText(firstName),
        lastName: asText(lastName),
        email: email === null ? null : asText(email),
        phone: phone === null ? null : asText(phone),
    };
}

// Fehler aus dem Service in den passenden HTTP-Status übersetzen.
function handleError(error: unknown, res: Response) {
    if (error instanceof GuestValidationError) {
        res.status(400).json({ message: error.message });
        return;
    }
    if (error instanceof GuestNotFoundError) {
        res.status(404).json({ message: error.message });
        return;
    }
    throw error; // alles andere: Express 5 macht daraus Status 500
}

// GET /api/guests?search=Han
export async function searchGuests(req: Request, res: Response) {
    const search = typeof req.query.search === "string" ? req.query.search : "";
    const guests = await guestService.searchGuests(search);
    res.json(guests);
}

// POST /api/guests
export async function createGuest(req: Request, res: Response) {
    try {
        const { firstName = "", lastName = "", email, phone } = pickGuestFields(req.body);
        const guest = await guestService.createGuest({ firstName, lastName, email, phone }, req.user!.userId);
        res.status(201).json(guest); // 201 = angelegt
    } catch (error) {
        handleError(error, res);
    }
}

// PATCH /api/guests/:id
export async function updateGuest(req: Request<{ id: string }>, res: Response) {
    try {
        // undefined-Felder rauswerfen, damit sie die bisherigen Werte nicht überschreiben
        const changes = Object.fromEntries(
            Object.entries(pickGuestFields(req.body)).filter(([, value]) => value !== undefined),
        );
        const guest = await guestService.updateGuest(req.params.id, changes, req.user!.userId);
        res.json(guest);
    } catch (error) {
        handleError(error, res);
    }
}
