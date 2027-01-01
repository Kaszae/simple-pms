import { Hotel, RoomType } from "../../generated/prisma/client";
import { prisma } from "../../shared/db";
import { addDays, todayInBerlin } from "../../shared/dates";
import { formatDate } from "../reservations/reservation.service";

// Zahlen für die Startseite (Übersicht). Nur lesend, kein eigenes Modell:
// alles wird aus Zimmern und Reservierungen berechnet.
// Die Listen "Anreisen heute" und "Abreisen heute" kommen aus den normalen Endpunkten
// (z. B. GET /bookings?arrivalDate=...), damit nach einem Check-in nur die Liste neu geladen wird.

export interface DashboardFilter {
    date?: string;  // "JJJJ-MM-TT", ohne Angabe: heute (deutsche Zeit)
    hotel?: string; // HPJ, HJ2, HJaD; ohne Angabe: alle Hotels
}

export class DashboardValidationError extends Error {} // -> 400

const OUTLOOK_DAYS = 7; // Ausblick: der gewählte Tag und die 6 Tage danach

// Eine Reservierung mit allem, was für die Zahlen gebraucht wird
interface Stay {
    roomId: string;
    bookingId: string;
    arrivalDate: Date;
    departureDate: Date;
    guestCount: number;
    room: { hotel: Hotel };
    booking: { checkedIn: boolean };
}

// ---------- Hilfsfunktionen ----------

function parseDay(value: string | undefined): Date {
    const text = value ?? todayInBerlin();
    const date = new Date(`${text}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== text) {
        throw new DashboardValidationError("date ist kein gültiges Datum (JJJJ-MM-TT)");
    }
    return date;
}

function parseHotel(value: string | undefined): Hotel | undefined {
    if (value === undefined) return undefined;
    const hotels = Object.values(Hotel) as string[];
    if (!hotels.includes(value)) {
        throw new DashboardValidationError(`hotel muss einer dieser Werte sein: ${hotels.join(", ")}`);
    }
    return value as Hotel;
}

function percent(part: number, total: number): number {
    return total === 0 ? 0 : Math.round((part / total) * 100);
}

function persons(stays: Stay[]): number {
    return stays.reduce((sum, s) => sum + s.guestCount, 0);
}

// Halboffener Zeitraum [Anreise, Abreise): Wer heute abreist, ist heute Nacht nicht mehr im Haus.
function isInHouse(stay: Stay, day: Date): boolean {
    return stay.arrivalDate.getTime() <= day.getTime() && day.getTime() < stay.departureDate.getTime();
}

// Die Zahlen eines Tages: gleich gerechnet für die Kacheln und für jede Zeile des Ausblicks
function figuresFor(day: Date, stays: Stay[], roomCount: number) {
    const arriving = stays.filter((s) => s.arrivalDate.getTime() === day.getTime());
    const departing = stays.filter((s) => s.departureDate.getTime() === day.getTime());
    const inHouse = stays.filter((s) => isInHouse(s, day));
    return {
        date: formatDate(day),
        arrivals: { rooms: arriving.length, persons: persons(arriving) },
        departures: { rooms: departing.length, persons: persons(departing) },
        inHouse: { rooms: inHouse.length, guests: persons(inHouse) },
        occupancyPercent: percent(inHouse.length, roomCount),
    };
}

// ---------- Use Case ----------

// GET /api/dashboard?date=...&hotel=...
export async function getDashboard(filter: DashboardFilter) {
    const day = parseDay(filter.date);
    const hotel = parseHotel(filter.hotel);
    const end = addDays(day, OUTLOOK_DAYS);

    // Zwei Abfragen für alles: alle Zimmer und alle Reservierungen, die den Zeitraum berühren
    // (auch die, die am ersten Tag abreisen – für "Abreisen heute").
    const [rooms, stays] = await Promise.all([
        prisma.room.findMany({
            where: hotel ? { hotel } : {},
            select: { id: true, hotel: true, roomType: true },
        }),
        prisma.reservation.findMany({
            where: {
                arrivalDate: { lt: end },
                departureDate: { gte: day },
                ...(hotel ? { room: { hotel } } : {}),
            },
            select: {
                roomId: true,
                bookingId: true,
                arrivalDate: true,
                departureDate: true,
                guestCount: true,
                room: { select: { hotel: true } },
                booking: { select: { checkedIn: true } },
            },
        }),
    ]);

    const today = figuresFor(day, stays, rooms.length);

    // Eingecheckt: wie viele der heute anreisenden Buchungen schon abgehakt sind
    const arrivingBookings = new Map<string, boolean>();
    for (const s of stays) {
        if (s.arrivalDate.getTime() === day.getTime()) arrivingBookings.set(s.bookingId, s.booking.checkedIn);
    }
    const checkedIn = [...arrivingBookings.values()].filter(Boolean).length;

    // Auslastung pro Hotel und freie Zimmer nach Typ für die Nacht des gewählten Tages
    const inHouse = stays.filter((s) => isInHouse(s, day));
    const occupiedRoomIds = new Set(inHouse.map((s) => s.roomId));
    const hotels = hotel ? [hotel] : Object.values(Hotel);
    const byHotel = hotels.map((h) => {
        const total = rooms.filter((r) => r.hotel === h).length;
        const occupied = inHouse.filter((s) => s.room.hotel === h).length;
        return { hotel: h, rooms: total, occupied, percent: percent(occupied, total) };
    });
    const freeTonight = Object.values(RoomType).map((type) => ({
        roomType: type,
        free: rooms.filter((r) => r.roomType === type && !occupiedRoomIds.has(r.id)).length,
    }));

    return {
        date: today.date,
        hotel: hotel ?? null,
        summary: {
            arrivals: { ...today.arrivals, bookings: arrivingBookings.size, checkedIn },
            departures: today.departures,
            inHouse: today.inHouse,
            occupancy: { rooms: rooms.length, occupied: today.inHouse.rooms, percent: today.occupancyPercent, byHotel },
            freeTonight,
        },
        // Der gewählte Tag steht als erste Zeile mit drin (im Frontend hervorgehoben)
        outlook: Array.from({ length: OUTLOOK_DAYS }, (_, i) => figuresFor(addDays(day, i), stays, rooms.length)),
    };
}
