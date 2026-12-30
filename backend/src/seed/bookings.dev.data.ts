import type { Hotel } from "../generated/prisma/client";

// Erfundene Testbuchungen rund um Juni 2027, nur für die Entwicklung.
// Bucher: über E-Mail oder Telefon aus guests.dev.data.ts (eindeutig, auch bei den zwei Hans Müller).
// Zimmer: über Hotel + Zimmernummer aus rooms.data.ts.
// Absichtlich dabei: zwei direkt aufeinanderfolgende Buchungen im selben Zimmer (HPJ 1),
// eine Buchung über den Monatswechsel Mai/Juni und eine über Juni/Juli,
// und zwei Buchungen mit mehreren Zimmern (eine davon mit unterschiedlicher Abreise).
export interface DevBookingRoom {
    hotel: Hotel;
    roomNumber: string;
    arrivalDate: string;    // JJJJ-MM-TT
    departureDate: string;  // JJJJ-MM-TT
    guestCount: number;
}

export interface DevBooking {
    booker: string;         // E-Mail oder Telefonnummer des Testgastes
    notes?: string;
    rooms: DevBookingRoom[];
}

export const devBookings: DevBooking[] = [
    // HPJ
    { booker: "hans.mueller@example.com", notes: "Anreise spät, ca. 22 Uhr", rooms: [
        { hotel: "HPJ", roomNumber: "1", arrivalDate: "2027-06-01", departureDate: "2027-06-05", guestCount: 2 },
    ] },
    { booker: "0176 4000004", rooms: [
        { hotel: "HPJ", roomNumber: "1", arrivalDate: "2027-06-05", departureDate: "2027-06-08", guestCount: 2 },
    ] },
    { booker: "hanna.schmidt@example.com", notes: "laktoseintolerant", rooms: [
        { hotel: "HPJ", roomNumber: "2", arrivalDate: "2027-06-03", departureDate: "2027-06-10", guestCount: 2 },
    ] },
    // Mehrere Zimmer, ein Zimmer reist früher ab
    { booker: "peter.hansen@example.com", notes: "Eltern reisen einen Tag früher ab", rooms: [
        { hotel: "HPJ", roomNumber: "5a", arrivalDate: "2027-06-12", departureDate: "2027-06-15", guestCount: 2 },
        { hotel: "HPJ", roomNumber: "6a", arrivalDate: "2027-06-12", departureDate: "2027-06-14", guestCount: 2 },
    ] },
    // Mehrere Zimmer, gleicher Zeitraum (Familie)
    { booker: "thomas.klein@example.com", notes: "Familienfeier, Zimmer nebeneinander", rooms: [
        { hotel: "HPJ", roomNumber: "6", arrivalDate: "2027-06-18", departureDate: "2027-06-21", guestCount: 2 },
        { hotel: "HPJ", roomNumber: "7", arrivalDate: "2027-06-18", departureDate: "2027-06-21", guestCount: 2 },
        { hotel: "HPJ", roomNumber: "8", arrivalDate: "2027-06-18", departureDate: "2027-06-21", guestCount: 1 },
    ] },
    { booker: "lukas.wagner@example.com", rooms: [
        { hotel: "HPJ", roomNumber: "10", arrivalDate: "2027-06-20", departureDate: "2027-06-27", guestCount: 1 },
    ] },

    // HJ2
    { booker: "sophie.hoffmann@example.com", notes: "Hochzeitstag am 6. Juni", rooms: [
        { hotel: "HJ2", roomNumber: "1N", arrivalDate: "2027-06-01", departureDate: "2027-06-14", guestCount: 2 },
    ] },
    { booker: "0157 6000006", rooms: [
        { hotel: "HJ2", roomNumber: "3N", arrivalDate: "2027-06-07", departureDate: "2027-06-09", guestCount: 1 },
    ] },
    { booker: "julia.schaefer@example.com", rooms: [
        { hotel: "HJ2", roomNumber: "4N", arrivalDate: "2027-06-15", departureDate: "2027-06-18", guestCount: 2 },
    ] },

    // HJaD
    { booker: "julia.schaefer@example.com", rooms: [
        { hotel: "HJaD", roomNumber: "205", arrivalDate: "2027-05-29", departureDate: "2027-06-03", guestCount: 2 },
    ] },
    { booker: "thomas.klein@example.com", rooms: [
        { hotel: "HJaD", roomNumber: "001", arrivalDate: "2027-06-02", departureDate: "2027-06-04", guestCount: 2 },
    ] },
    { booker: "0152 2000002", notes: "Geschäftsreise, Rechnung an Firma", rooms: [
        { hotel: "HJaD", roomNumber: "004", arrivalDate: "2027-06-10", departureDate: "2027-06-12", guestCount: 1 },
    ] },
    { booker: "hanna.schmidt@example.com", rooms: [
        { hotel: "HJaD", roomNumber: "103", arrivalDate: "2027-06-25", departureDate: "2027-07-02", guestCount: 2 },
    ] },
];
