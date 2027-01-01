// Das heutige Datum im Hotel ("JJJJ-MM-TT"), also nach deutscher Zeit – wie im Backend (shared/dates.ts).
// Das Format "en-CA" ergibt genau JJJJ-MM-TT.
export function todayInBerlin(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(now);
}
