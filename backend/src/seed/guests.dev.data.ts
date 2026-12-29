import type { GuestInput } from "../modules/guests/guest.service";

// Erfundene Testgäste, nur für die Entwicklung.
// Absichtlich dabei: zwei "Hans Müller" (gleicher Name, andere Kontaktdaten),
// Gäste nur mit E-Mail und Gäste nur mit Telefon.
export const devGuests: GuestInput[] = [
    { firstName: "Hans", lastName: "Müller", email: "hans.mueller@example.com", phone: "0171 1000001" },
    { firstName: "Hans", lastName: "Müller", phone: "0152 2000002" },
    { firstName: "Hanna", lastName: "Schmidt", email: "hanna.schmidt@example.com" },
    { firstName: "Peter", lastName: "Hansen", email: "peter.hansen@example.com", phone: "0160 3000003" },
    { firstName: "Anna", lastName: "Becker", phone: "0176 4000004" },
    { firstName: "Lukas", lastName: "Wagner", email: "lukas.wagner@example.com" },
    { firstName: "Sophie", lastName: "Hoffmann", email: "sophie.hoffmann@example.com", phone: "0151 5000005" },
    { firstName: "Mehmet", lastName: "Yılmaz", phone: "0157 6000006" },
    { firstName: "Julia", lastName: "Schäfer", email: "julia.schaefer@example.com" },
    { firstName: "Thomas", lastName: "Klein", email: "thomas.klein@example.com", phone: "0172 7000007" },
];
