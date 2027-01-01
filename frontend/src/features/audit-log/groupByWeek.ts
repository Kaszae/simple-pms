import { todayInBerlin } from "../../utils/dates";
import type { AuditLogEntry } from "./audit-log.api";

// Einträge nach Kalenderwochen gruppieren (Montag bis Sonntag, deutsche Zeit, KW nach ISO 8601).

const DAY = 24 * 60 * 60 * 1000;

export interface WeekGroup {
  key: string;      // Montag der Woche, "JJJJ-MM-TT"
  label: string;    // "Diese Woche", "Letzte Woche" oder "KW 51"
  detail: string;   // z. B. "KW 53, 28.12.2026–3.1.2027" bzw. "14.–20.12.2026"
  entries: AuditLogEntry[];
}

// Montag der Woche zu einem Kalendertag ("JJJJ-MM-TT"), als Datum um Mitternacht UTC
function mondayOf(isoDate: string): Date {
  const date = new Date(`${isoDate}T00:00:00Z`);
  const weekday = (date.getUTCDay() + 6) % 7; // Montag = 0 … Sonntag = 6
  return new Date(date.getTime() - weekday * DAY);
}

// Kalenderwoche nach ISO 8601: die Woche gehört zu dem Jahr, in dem ihr Donnerstag liegt
function isoWeek(monday: Date): number {
  const thursday = new Date(monday.getTime() + 3 * DAY);
  const jan1 = Date.UTC(thursday.getUTCFullYear(), 0, 1);
  return 1 + Math.floor((thursday.getTime() - jan1) / (7 * DAY));
}

// "14.–20.12.2026", "30.11.–6.12.2026" oder "28.12.2026–3.1.2027"
function formatRange(monday: Date, sunday: Date): string {
  const d = (x: Date) => x.getUTCDate();
  const m = (x: Date) => x.getUTCMonth() + 1;
  const y = (x: Date) => x.getUTCFullYear();
  if (y(monday) !== y(sunday)) return `${d(monday)}.${m(monday)}.${y(monday)}–${d(sunday)}.${m(sunday)}.${y(sunday)}`;
  if (m(monday) !== m(sunday)) return `${d(monday)}.${m(monday)}.–${d(sunday)}.${m(sunday)}.${y(sunday)}`;
  return `${d(monday)}.–${d(sunday)}.${m(sunday)}.${y(sunday)}`;
}

// Einträge kommen schon neueste zuerst; die Reihenfolge bleibt in jeder Gruppe erhalten
export function groupByWeek(entries: AuditLogEntry[], now: Date = new Date()): WeekGroup[] {
  const thisMonday = mondayOf(todayInBerlin(now)).getTime();
  const groups = new Map<string, WeekGroup>();

  for (const entry of entries) {
    const monday = mondayOf(todayInBerlin(new Date(entry.createdAt))); // Tag nach deutscher Zeit
    const key = monday.toISOString().slice(0, 10);
    let group = groups.get(key);
    if (!group) {
      const week = isoWeek(monday);
      const range = formatRange(monday, new Date(monday.getTime() + 6 * DAY));
      const label =
        monday.getTime() === thisMonday ? "Diese Woche"
        : monday.getTime() === thisMonday - 7 * DAY ? "Letzte Woche"
        : `KW ${week}`;
      group = { key, label, detail: label.startsWith("KW") ? range : `KW ${week}, ${range}`, entries: [] };
      groups.set(key, group);
    }
    group.entries.push(entry);
  }
  return [...groups.values()];
}
