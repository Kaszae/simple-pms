import { compareRooms, type Hotel } from "../rooms/room.labels";
import type { AuditLogEntry } from "./audit-log.api";

// Macht aus einem Audit-Log-Eintrag lesbare Angaben, z. B.
//   title: "Eingecheckt"   person: "Wagner, Lukas"   rooms: "HPJ 9, HPJ 11"
// before/after sind gespeicherte Stände (JSON). Ihr Aufbau hängt davon ab, was geändert wurde,
// und ältere Einträge haben manche Felder noch nicht – deshalb ist hier alles optional.

interface Person { firstName?: string; lastName?: string }
interface Room { hotel?: string; roomNumber?: string }
interface Snapshot extends Person {
  booker?: Person;                 // Buchung
  booking?: { booker?: Person };   // Reservierung
  reservations?: { room?: Room }[]; // Buchung: alle Zimmer
  room?: Room;                     // Reservierung: ein Zimmer
  roomId?: string;
  bookerId?: string;
  notes?: string | null;
  checkedIn?: boolean;
  arrivalDate?: string | null;
  departureDate?: string | null;
  guestCount?: number;
}

function asSnapshot(value: unknown): Snapshot {
  return value !== null && typeof value === "object" ? (value as Snapshot) : {};
}

function personName(p?: Person): string | undefined {
  if (!p?.lastName) return undefined;
  return p.firstName ? `${p.lastName}, ${p.firstName}` : p.lastName;
}

// Zimmer sortiert (Hotel, dann Nummer) als Text: "HPJ 9, HPJ 11"
function roomNames(rooms: (Room | undefined)[]): string {
  return rooms
    .filter((r): r is { hotel: Hotel; roomNumber: string } => Boolean(r?.hotel && r.roomNumber))
    .sort(compareRooms)
    .map((r) => `${r.hotel} ${r.roomNumber}`)
    .join(", ");
}

// Was hat sich geändert? Nur Felder, die in beiden Ständen vorkommen.
function changes(before: Snapshot, after: Snapshot, labels: [keyof Snapshot, string][]): string[] {
  return labels.filter(([key]) => key in before && key in after && before[key] !== after[key]).map(([, label]) => label);
}

const bookingFields: [keyof Snapshot, string][] = [
  ["notes", "Bemerkungen geändert"],
  ["bookerId", "Bucher geändert"],
  ["arrivalDate", "Anreise verschoben"],
  ["departureDate", "Abreise verschoben"],
];
const reservationFields: [keyof Snapshot, string][] = [
  ["roomId", "Zimmer gewechselt"],
  ["arrivalDate", "Anreise geändert"],
  ["departureDate", "Abreise geändert"],
  ["guestCount", "Personen geändert"],
];

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// previousPerson: beim Wechsel des Buchers, wer es vorher war
export function describeAuditEntry(entry: AuditLogEntry): { title: string; person: string; rooms: string; previousPerson?: string } {
  const before = asSnapshot(entry.before);
  const after = asSnapshot(entry.after);
  const current = entry.action === "DELETE" ? before : after; // bei DELETE gibt es nur "vorher"

  // Wer und welche Zimmer?
  const person =
    personName(current.booker) ?? personName(current.booking?.booker) ?? (entry.entityType === "GUEST" ? personName(current) : undefined);
  const rooms = roomNames(current.reservations ? current.reservations.map((r) => r.room) : [current.room]);


  let title: string;
  switch (entry.entityType) {
    case "BOOKING": {
      if (entry.action === "CREATE") title = "Buchung angelegt";
      else if (entry.action === "DELETE") title = "Buchung storniert";
      else {
        const parts: string[] = [];
        if (before.checkedIn !== undefined && after.checkedIn !== undefined && before.checkedIn !== after.checkedIn) {
          parts.push(after.checkedIn ? "eingecheckt" : "Check-in entfernt");
        }
        parts.push(...changes(before, after, bookingFields));
        // Zimmer beim Ändern des Zeitraums getauscht? Dann unterscheiden sich die Zimmer vorher und nachher.
        if (before.reservations && after.reservations) {
          const roomsBefore = roomNames(before.reservations.map((r) => r.room));
          if (roomsBefore !== roomNames(after.reservations.map((r) => r.room))) parts.push("Zimmer gewechselt");
        }
        title = parts.length > 0 ? capitalize(parts.join(", ")) : "Buchung geändert";
      }
      break;
    }
    case "RESERVATION": {
      if (entry.action === "CREATE") title = "Zimmer hinzugefügt";
      else if (entry.action === "DELETE") title = "Zimmer storniert";
      else {
        const parts = changes(before, after, reservationFields);
        title = parts.length > 0 ? capitalize(parts.join(", ")) : "Zimmer geändert";
      }
      break;
    }
    case "GUEST":
      title = entry.action === "CREATE" ? "Gast angelegt" : entry.action === "DELETE" ? "Gast gelöscht" : "Gast geändert";
      break;
    default:
      title = entry.action === "LOGIN" ? "Anmeldung" : "Änderung";
  }

  const bookerChanged =
    entry.entityType === "BOOKING" && before.bookerId !== undefined && after.bookerId !== undefined && before.bookerId !== after.bookerId;
  const previousPerson = bookerChanged ? personName(before.booker) : undefined;

  return { title, person: person ?? "", rooms, previousPerson };
}
