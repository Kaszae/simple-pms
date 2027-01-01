// Hilfen für reine Kalendertage ("JJJJ-MM-TT", ohne Uhrzeit).

const DAY_MS = 24 * 60 * 60 * 1000;

// Das heutige Datum im Hotel, also nach deutscher Zeit – nicht nach UTC.
// Sonst wäre zwischen Mitternacht und 1 bzw. 2 Uhr nachts noch "gestern".
// Das Format "en-CA" ergibt genau JJJJ-MM-TT.
export function todayInBerlin(now: Date = new Date()): string {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(now);
}

// Kalendertage addieren. Die Daten liegen als Mitternacht UTC vor, daher gibt es keine Zeitumstellung.
export function addDays(date: Date, days: number): Date {
    return new Date(date.getTime() + days * DAY_MS);
}
