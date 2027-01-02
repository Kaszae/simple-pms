import type { Request, Response } from "express";
import * as roomService from "./room.service";
import { RoomValidationError } from "./room.service";

// Controller: holt die Filter aus der URL (?hotel=...&persons=...), ruft den Service auf und schickt die Antwort.

function readFilter(req: Request) {
    const query = (key: string) => (typeof req.query[key] === "string" ? (req.query[key] as string) : undefined);
    return {
        hotel: query("hotel"),
        roomType: query("roomType"),
        outdoor: query("outdoor"),
        persons: query("persons"),
        from: query("from"),
        to: query("to"),
        excludeBooking: query("excludeBooking"), // nur für /available
    };
}

function handleError(error: unknown, res: Response) {
    if (error instanceof RoomValidationError) {
        res.status(400).json({ message: error.message });
        return;
    }
    throw error; // alles andere: Express 5 macht daraus Status 500
}

// GET /api/rooms?hotel=HPJ&roomType=DOUBLE&outdoor=BALCONY&persons=2
export async function listRooms(req: Request, res: Response) {
    try {
        res.json(await roomService.listRooms(readFilter(req)));
    } catch (error) {
        handleError(error, res);
    }
}

// GET /api/rooms/available?from=2027-06-01&to=2027-06-05  (+ dieselben Filter wie oben)
// Optional &excludeBooking=<id>: die Zimmer dieser Buchung zählen nicht als belegt
export async function findAvailableRooms(req: Request, res: Response) {
    const { from, to, ...filter } = readFilter(req);
    try {
        res.json(await roomService.findAvailableRooms({ ...filter, from: from ?? "", to: to ?? "" }));
    } catch (error) {
        handleError(error, res);
    }
}
