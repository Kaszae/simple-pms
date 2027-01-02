// Das heutige Datum im Hotel ("JJJJ-MM-TT"), also nach deutscher Zeit – wie im Backend (shared/dates.ts).
// Das Format "en-CA" ergibt genau JJJJ-MM-TT.
export function todayInBerlin(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(now);
}

// Rechnen mit reinen Kalendertagen ("JJJJ-MM-TT"). Intern als Mitternacht UTC, daher keine Zeitumstellung.
const DAY_MS = 24 * 60 * 60 * 1000;
const toUtc = (isoDate: string) => Date.parse(`${isoDate}T00:00:00Z`);

// addDays("2027-01-01", 3) -> "2027-01-04"
export function addDays(isoDate: string, days: number): string {
  return new Date(toUtc(isoDate) + days * DAY_MS).toISOString().slice(0, 10);
}

// daysBetween("2027-01-01", "2027-01-04") -> 3
export function daysBetween(from: string, to: string): number {
  return Math.round((toUtc(to) - toUtc(from)) / DAY_MS);
}

// Samstag oder Sonntag?
export function isWeekend(isoDate: string): boolean {
  const weekday = new Date(toUtc(isoDate)).getUTCDay();
  return weekday === 0 || weekday === 6;
}
