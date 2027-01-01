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
