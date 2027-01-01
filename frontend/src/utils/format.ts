// Kleine Helfer für Texte in der Oberfläche.

// "2027-06-01" -> "Dienstag, 1. Juni 2027".
// Als UTC lesen: Das Datum ist ein reiner Kalendertag, sonst könnte es sich um einen Tag verschieben.
export function formatLongDate(isoDate: string): string {
  return new Intl.DateTimeFormat("de-DE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${isoDate}T00:00:00Z`));
}

// Einzahl oder Mehrzahl: plural(1, "Person", "Personen") -> "1 Person"
export function plural(count: number, singular: string, pluralForm: string): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

// "2027-01-01" -> "Fr., 1.1." (kurz, für Tabellen)
export function formatShortDay(isoDate: string): string {
  return new Intl.DateTimeFormat("de-DE", { weekday: "short", day: "numeric", month: "numeric", timeZone: "UTC" })
    .format(new Date(`${isoDate}T00:00:00Z`));
}

// Zeitpunkt (ISO mit Uhrzeit) nach deutscher Zeit: "Heute, 15:32", "Gestern, 18:04" oder "Mi., 30.12., 18:04"
export function formatTimestamp(isoDateTime: string, now: Date = new Date()): string {
  const berlin = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("de-DE", { ...options, timeZone: "Europe/Berlin" });
  const day = berlin({ year: "numeric", month: "2-digit", day: "2-digit" });
  const date = new Date(isoDateTime);
  const time = berlin({ hour: "2-digit", minute: "2-digit" }).format(date);
  if (day.format(date) === day.format(now)) return `Heute, ${time}`;
  if (day.format(date) === day.format(new Date(now.getTime() - 24 * 60 * 60 * 1000))) return `Gestern, ${time}`;
  return `${berlin({ weekday: "short", day: "numeric", month: "numeric" }).format(date)}, ${time}`;
}
