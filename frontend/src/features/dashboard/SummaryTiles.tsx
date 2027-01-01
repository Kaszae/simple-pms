import type { ReactNode } from "react";
import { hotelColorClasses, roomTypeLabels } from "../rooms/room.labels";
import { plural } from "../../utils/format";
import type { DashboardSummary } from "./dashboard.api";

// Teil 1 der Startseite: Kennzahlen als Kacheln.

function Tile({ title, value, unit, detail, children }: { title: string; value: ReactNode; unit?: string; detail?: ReactNode; children?: ReactNode }) {
  return (
    <section aria-label={title} className="rounded-card border border-border bg-surface p-4 shadow-card">
      <h2 className="text-sm font-medium text-muted">{title}</h2>
      <p className="mt-1 text-3xl font-semibold tabular-nums">
        {value}
        {unit && <span className="ml-1.5 text-base font-normal text-muted">{unit}</span>}
      </p>
      {detail && <p className="mt-1 text-sm text-muted">{detail}</p>}
      {children}
    </section>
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

export default function SummaryTiles({ summary, showByHotel }: { summary: DashboardSummary; showByHotel: boolean }) {
  const { arrivals, departures, inHouse, occupancy, freeTonight } = summary;
  const checkedInPercent = arrivals.bookings === 0 ? 0 : Math.round((arrivals.checkedIn / arrivals.bookings) * 100);
  const freeTotal = freeTonight.reduce((sum, f) => sum + f.free, 0);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Tile
        title="Anreisen heute"
        value={arrivals.rooms}
        unit="Zimmer"
        detail={`${plural(arrivals.persons, "Person", "Personen")} · ${plural(arrivals.bookings, "Buchung", "Buchungen")}`}
      />

      <Tile title="Abreisen heute" value={departures.rooms} unit="Zimmer" detail={plural(departures.persons, "Person", "Personen")} />

      <Tile title="Im Haus" value={inHouse.rooms} unit="Zimmer" detail={`${plural(inHouse.guests, "Gast", "Gäste")} heute Nacht`} />

      <Tile
        title="Eingecheckt"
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
