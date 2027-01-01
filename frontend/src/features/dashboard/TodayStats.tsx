import type { ReactNode } from "react";
import { hotelColorClasses, roomTypeLabels } from "../rooms/room.labels";
import { plural } from "../../utils/format";
import type { DashboardSummary } from "./dashboard.api";

// Die übrigen Zahlen für heute Nacht: bewusst ruhig, eine gemeinsame Fläche mit feinen Trennlinien
// statt einzelner Karten.

function Stat({ title, value, unit, detail, children }: { title: string; value: ReactNode; unit?: string; detail?: string; children?: ReactNode }) {
  return (
    <section aria-label={title} className="p-5">
      <h2 className="text-sm font-medium text-muted">{title}</h2>
      <p className="mt-1 text-3xl font-semibold">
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
    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-muted" aria-hidden="true">
      <div className={`h-full rounded-full ${colorClass}`} style={{ width: `${Math.min(percent, 100)}%` }} />
    </div>
  );
}

interface Props {
  summary: DashboardSummary;
  showByHotel: boolean; // alle Hotels: ein Balken pro Hotel; ein Hotel gewählt: ein Balken in seiner Farbe
}

export default function TodayStats({ summary, showByHotel }: Props) {
  const { inHouse, occupancy, freeTonight } = summary;
  const freeTotal = freeTonight.reduce((sum, f) => sum + f.free, 0);

  return (
    <div className="mt-4 grid divide-y divide-border rounded-card border border-border bg-surface md:grid-cols-3 md:divide-x md:divide-y-0">
      <Stat title="Im Haus" value={inHouse.rooms} unit="Zimmer" detail={`${plural(inHouse.guests, "Gast", "Gäste")} heute Nacht`} />

      <Stat title="Auslastung heute" value={`${occupancy.percent} %`} detail={`${occupancy.occupied} von ${occupancy.rooms} Zimmern belegt`}>
        {!showByHotel && occupancy.byHotel[0] && (
          <div className="mt-3 flex items-center">
            <Bar percent={occupancy.percent} colorClass={hotelColorClasses[occupancy.byHotel[0].hotel]} />
          </div>
        )}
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
      </Stat>

      <Stat title="Frei heute Nacht" value={freeTotal} unit="Zimmer">
        <ul className="mt-2 space-y-0.5 text-sm">
          {freeTonight.map((f) => (
            <li key={f.roomType} className="flex justify-between">
              <span className="text-muted">{roomTypeLabels[f.roomType]}</span>
              <span className="tabular-nums">{f.free}</span>
            </li>
          ))}
        </ul>
      </Stat>
    </div>
  );
}
