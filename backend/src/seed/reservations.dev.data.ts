import type { Hotel } from "../generated/prisma/client";

// Erfundene Testreservierungen rund um Juni 2027, nur für die Entwicklung.
// Gast: über E-Mail oder Telefon aus guests.dev.data.ts (eindeutig, auch bei den zwei Hans Müller).
// Zimmer: über Hotel + Zimmernummer aus rooms.data.ts.
// Absichtlich dabei: zwei direkt aufeinanderfolgende Buchungen im selben Zimmer (HPJ 1),
// eine Buchung über den Monatswechsel Mai/Juni und eine über Juni/Juli.
export interface DevReservation {
    guest: string;          // E-Mail oder Telefonnummer des Testgastes
    hotel: Hotel;
    roomNumber: string;
    arrivalDate: string;    // JJJJ-MM-TT
    departureDate: string;  // JJJJ-MM-TT
    guestCount: number;
    notes?: string;
}

export const devReservations: DevReservation[] = [
    // HPJ
    { guest: "hans.mueller@example.com", hotel: "HPJ", roomNumber: "1", arrivalDate: "2027-06-01", departureDate: "2027-06-05", guestCount: 2, notes: "Anreise spät, ca. 22 Uhr" },
    { guest: "0176 4000004", hotel: "HPJ", roomNumber: "1", arrivalDate: "2027-06-05", departureDate: "2027-06-08", guestCount: 2 },
    { guest: "hanna.schmidt@example.com", hotel: "HPJ", roomNumber: "2", arrivalDate: "2027-06-03", departureDate: "2027-06-10", guestCount: 2, notes: "laktoseintolerant" },
    { guest: "peter.hansen@example.com", hotel: "HPJ", roomNumber: "5a", arrivalDate: "2027-06-12", departureDate: "2027-06-15", guestCount: 2 },
    { guest: "lukas.wagner@example.com", hotel: "HPJ", roomNumber: "10", arrivalDate: "2027-06-20", departureDate: "2027-06-27", guestCount: 1 },

    // HJ2
    { guest: "sophie.hoffmann@example.com", hotel: "HJ2", roomNumber: "1N", arrivalDate: "2027-06-01", departureDate: "2027-06-14", guestCount: 2, notes: "Hochzeitstag am 6. Juni" },
    { guest: "0157 6000006", hotel: "HJ2", roomNumber: "3N", arrivalDate: "2027-06-07", departureDate: "2027-06-09", guestCount: 1 },
    { guest: "julia.schaefer@example.com", hotel: "HJ2", roomNumber: "4N", arrivalDate: "2027-06-15", departureDate: "2027-06-18", guestCount: 2 },

    // HJaD
    { guest: "julia.schaefer@example.com", hotel: "HJaD", roomNumber: "205", arrivalDate: "2027-05-29", departureDate: "2027-06-03", guestCount: 2 },
    { guest: "thomas.klein@example.com", hotel: "HJaD", roomNumber: "001", arrivalDate: "2027-06-02", departureDate: "2027-06-04", guestCount: 2 },
    { guest: "0152 2000002", hotel: "HJaD", roomNumber: "004", arrivalDate: "2027-06-10", departureDate: "2027-06-12", guestCount: 1, notes: "Geschäftsreise, Rechnung an Firma" },
    { guest: "hanna.schmidt@example.com", hotel: "HJaD", roomNumber: "103", arrivalDate: "2027-06-25", departureDate: "2027-07-02", guestCount: 2 },
];
