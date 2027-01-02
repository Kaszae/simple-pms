import { Hotel, OutdoorArea, RoomType } from "../../generated/prisma/client";
import { prisma } from "../../shared/db";

// Geschäftslogik für Zimmer: alle Zimmer anzeigen und freie Zimmer suchen.
// Zimmer selbst werden nicht über die API angelegt oder geändert (kommen per Seed).

export interface RoomFilter {
    hotel?: string;    // HPJ, HJ2, HJaD
    roomType?: string; // SINGLE, DOUBLE, DOUBLE_PLUS
    outdoor?: string;  // NONE, BALCONY, TERRACE
    persons?: string;  // Mindest-Belegung, z. B. "3"
}

export interface AvailabilityFilter extends RoomFilter {
    from: string; // Anreise, "JJJJ-MM-TT"
    to: string;   // Abreise, "JJJJ-MM-TT"
    excludeBooking?: string; // Zimmer dieser Buchung zählen nicht als belegt (beim Ändern ihres Zeitraums)
}

export class RoomValidationError extends Error {} // -> 400

// ---------- Hilfsfunktionen ----------

function parseDate(value: string | undefined, label: string): Date {
    const date = new Date(`${value}T00:00:00Z`);
    if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
        throw new RoomValidationError(`${label} fehlt oder ist kein gültiges Datum (JJJJ-MM-TT)`);
    }
    return date;
}

// Prüft, ob ein Text einer der erlaubten Enum-Werte ist, z. B. "HPJ" bei Hotel.
function parseEnum<T extends string>(value: string | undefined, allowed: Record<string, T>, label: string): T | undefined {
    if (value === undefined) return undefined;
    const values = Object.values(allowed);
    if (!values.includes(value as T)) {
        throw new RoomValidationError(`${label} muss einer dieser Werte sein: ${values.join(", ")}`);
    }
    return value as T;
}

// Baut aus den Filtern die Bedingung für Prisma
function buildWhere(filter: RoomFilter) {
    let persons: number | undefined;
    if (filter.persons !== undefined) {
        persons = Number(filter.persons);
        if (!Number.isInteger(persons) || persons < 1) {
            throw new RoomValidationError("persons muss eine ganze Zahl ab 1 sein");
        }
    }

    return {
        hotel: parseEnum(filter.hotel, Hotel, "hotel"),
        roomType: parseEnum(filter.roomType, RoomType, "roomType"),
        outdoorArea: parseEnum(filter.outdoor, OutdoorArea, "outdoor"),
        maxOccupancy: persons !== undefined ? { gte: persons } : undefined, // passen mindestens so viele rein
    };
}

// Sortiert nach Hotel und dann "natürlich" nach Zimmernummer: 1, 2, 10 statt 1, 10, 2
function sortRooms<T extends { hotel: string; roomNumber: string }>(rooms: T[]): T[] {
    const hotelOrder = Object.values(Hotel) as string[];
    return [...rooms].sort((a, b) =>
        hotelOrder.indexOf(a.hotel) - hotelOrder.indexOf(b.hotel)
        || a.roomNumber.localeCompare(b.roomNumber, "de", { numeric: true }),
    );
}

// ---------- Use Cases ----------

// GET /api/rooms: alle Zimmer, optional gefiltert (Zeilen der Belegungsübersicht)
export async function listRooms(filter: RoomFilter) {
    const rooms = await prisma.room.findMany({ where: buildWhere(filter) });
    return sortRooms(rooms);
}

// GET /api/rooms/available: freie Zimmer im Zeitraum [from, to)
// Ein Zimmer ist frei, wenn es KEINE Reservierung hat, die sich mit dem Zeitraum überschneidet.
// Mit excludeBooking werden die Reservierungen einer Buchung ignoriert: So sieht man beim Ändern ihres
// Zeitraums, ob ihre Zimmer auch im neuen Zeitraum noch frei sind.
export async function findAvailableRooms(filter: AvailabilityFilter) {
    const from = parseDate(filter.from, "from (Anreise)");
    const to = parseDate(filter.to, "to (Abreise)");
    if (to <= from) {
        throw new RoomValidationError("Die Abreise (to) muss nach der Anreise (from) liegen");
    }

    const rooms = await prisma.room.findMany({
        where: {
            ...buildWhere(filter),
            reservations: {
                none: {
                    arrivalDate: { lt: to },    // beginnt vor unserer Abreise
                    departureDate: { gt: from }, // und endet nach unserer Anreise
                    // Beim Ändern belegt die Buchung ihre Zimmer selbst – das soll nicht mitzählen.
                    // undefined heißt für Prisma: keine Bedingung.
                    bookingId: filter.excludeBooking ? { not: filter.excludeBooking } : undefined,
                },
            },
        },
    });
    return sortRooms(rooms);
}
