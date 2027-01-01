import type { ReactNode } from "react";
import { Link } from "react-router";
import { hotelColorClasses, roomTypeLabels } from "../rooms/room.labels";
import { plural } from "../../utils/format";
import type { DashboardSummary } from "./dashboard.api";

// Teil 1 der Startseite: Kennzahlen als Kacheln.

interface TileProps {
  title: string;
  value: ReactNode;
  unit?: string;
  detail?: ReactNode;
  to?: string; // mit Ziel wird die ganze Kachel zum Link, z. B. zur Liste der Anreisen
  children?: ReactNode;
}

function Tile({ title, value, unit, detail, to, children }: TileProps) {
  const box = "block rounded-card border border-border bg-surface p-4 shadow-card";
  const content = (
    <section aria-label={title}>
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-medium text-muted">{title}</h2>
        {to && (
          <span aria-hidden="true" className="text-sm text-muted transition-colors group-hover:text-primary">
            Liste →
          </span>
        )}
      </div>
      <p className="mt-1 text-3xl font-semibold tabular-nums">
        {value}
        {unit && <span className="ml-1.5 text-base font-normal text-muted">{unit}</span>}
      </p>
      {detail && <p className="mt-1 text-sm text-muted">{detail}</p>}
      {children}
    </section>
  );

  return to ? (
    <Link to={to} className={`group ${box} transition-colors hover:border-primary`}>
      {content}
    </Link>
  ) : (
    <div className={box}>{content}</div>
  );
}

// Schmaler Balken für Prozentwerte
function Bar({ percent, colorClass }: { percent: number; colorClass: string }) {
  return (
    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-muted">
      <div className={`h-full rounded-full ${colorClass}`} style={{ width: `${Math.min(percent, 100)}%` }} />
    </div>
  );
}

// linkSearch: gewählter Hotelfilter für die Links der Kacheln, z. B. "?hotel=HPJ"
export default function SummaryTiles({ summary, showByHotel, linkSearch }: { summary: DashboardSummary; showByHotel: boolean; linkSearch: string }) {
  const { arrivals, departures, inHouse, occupancy, freeTonight } = summary;
  const checkedInPercent = arrivals.bookings === 0 ? 0 : Math.round((arrivals.checkedIn / arrivals.bookings) * 100);
  const freeTotal = freeTonight.reduce((sum, f) => sum + f.free, 0);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {/* Eingecheckt: wie viele der heute anreisenden Buchungen schon abgehakt sind. Klick -> Checkliste */}
      <Tile
        title="Eingecheckt"
        to={`/arrivals${linkSearch}`}
        value={arrivals.bookings === 0 ? "–" : `${arrivals.checkedIn} von ${arrivals.bookings}`}
        unit={arrivals.bookings === 0 ? undefined : "Buchungen"}
        detail={arrivals.bookings === 0 ? "Heute keine Anreisen" : undefined}
      >
        {arrivals.bookings > 0 && (
          <div className="mt-3 flex items-center">
            <Bar percent={checkedInPercent} colorClass="bg-success" />
          </div>
        )}
      </Tile>

      {/* Abreisen: nur die Anzahl, abgehakt wird hier nichts */}
      <Tile
        title="Abreisen heute"
        to={`/departures${linkSearch}`}
        value={departures.rooms}
        unit="Zimmer"
        detail={plural(departures.persons, "Person", "Personen")}
      />

      <Tile title="Im Haus" value={inHouse.rooms} unit="Zimmer" detail={`${plural(inHouse.guests, "Gast", "Gäste")} heute Nacht`} />

      <Tile title="Auslastung" value={`${occupancy.percent} %`} detail={`${occupancy.occupied} von ${occupancy.rooms} Zimmern belegt`}>
        {showByHotel && (
          <ul className="mt-3 space-y-1.5">
            {occupancy.byHotel.map((h) => (
              <li key={h.hotel} className="flex items-center gap-2 text-sm">
                <span className="w-10 shrink-0 font-medium">{h.hotel}</span>
                <Bar percent={h.percent} colorClass={hotelColorClasses[h.hotel]} />
                <span className="w-10 shrink-0 text-right tabular-nums text-muted">{h.percent} %</span>
              </li>
            ))}
          </ul>
        )}
      </Tile>

      <Tile title="Frei heute Nacht" value={freeTotal} unit="Zimmer">
        <ul className="mt-2 space-y-0.5 text-sm">
          {freeTonight.map((f) => (
            <li key={f.roomType} className="flex justify-between">
              <span className="text-muted">{roomTypeLabels[f.roomType]}</span>
              <span className="tabular-nums">{f.free}</span>
            </li>
          ))}
        </ul>
      </Tile>
    </div>
  );
}

// Platzhalter, solange die Zahlen das erste Mal geladen werden
export function SummaryTilesSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Kennzahlen werden geladen">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="h-32 animate-pulse rounded-card border border-border bg-surface-muted" />
      ))}
    </div>
  );
}
