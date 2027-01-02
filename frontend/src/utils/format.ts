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

// "2027-01-01" -> "1.1." (kurz, z. B. im Kopf der Belegung)
export function formatDayMonth(isoDate: string): string {
  const [, month, day] = isoDate.split("-").map(Number);
  return `${day}.${month}.`;
}

// Zeitraum lesbar: "1.–14. Januar 2027", "28. Dezember – 10. Januar 2027" bzw. über den Jahreswechsel
// "28. Dezember 2026 – 10. Januar 2027"
export function formatDayRange(from: string, to: string): string {
  const parts = (iso: string) => {
    const date = new Date(`${iso}T00:00:00Z`);
    return {
      day: date.getUTCDate(),
      month: new Intl.DateTimeFormat("de-DE", { month: "long", timeZone: "UTC" }).format(date),
      year: date.getUTCFullYear(),
    };
  };
  const a = parts(from);
  const b = parts(to);
  if (a.year !== b.year) return `${a.day}. ${a.month} ${a.year} – ${b.day}. ${b.month} ${b.year}`;
  if (a.month !== b.month) return `${a.day}. ${a.month} – ${b.day}. ${b.month} ${b.year}`;
  return `${a.day}.–${b.day}. ${b.month} ${b.year}`;
}

// Aufenthalt: "Fr., 1. Januar bis Mo., 4. Januar 2027" (über den Jahreswechsel mit beiden Jahren)
export function formatStay(arrival: string, departure: string): string {
  const format = (iso: string, withYear: boolean) =>
    new Intl.DateTimeFormat("de-DE", {
      weekday: "short",
      day: "numeric",
      month: "long",
      ...(withYear ? { year: "numeric" } : {}),
      timeZone: "UTC",
    }).format(new Date(`${iso}T00:00:00Z`));
  const sameYear = arrival.slice(0, 4) === departure.slice(0, 4);
  return `${format(arrival, !sameYear)} bis ${format(departure, true)}`;
}
