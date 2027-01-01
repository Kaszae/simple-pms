import type { Hotel } from "../rooms/room.labels";
import CheckInHero from "./CheckInHero";
import DeparturesCard from "./DeparturesCard";
import TodayStats from "./TodayStats";
import type { DashboardSummary } from "./dashboard.api";

// Teil 1 der Startseite: die Kennzahlen.
// Oben die Hauptsache (Check-in) und die Abreisen, darunter die übrigen Zahlen als ruhige Zeile.
interface Props {
  summary: DashboardSummary;
  date: string;
  hotel?: Hotel;
  linkSearch: string; // gewählter Hotelfilter für die Links, z. B. "?hotel=HPJ"
}

export default function SummaryTiles({ summary, date, hotel, linkSearch }: Props) {
  return (
    <>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <CheckInHero arrivals={summary.arrivals} date={date} hotel={hotel} linkSearch={linkSearch} />
        </div>
        <DeparturesCard departures={summary.departures} linkSearch={linkSearch} />
      </div>
      <TodayStats summary={summary} showByHotel={hotel === undefined} />
    </>
  );
}

// Platzhalter, solange die Zahlen das erste Mal geladen werden (gleiche Form wie oben)
export function SummaryTilesSkeleton() {
  return (
    <div aria-busy="true" aria-label="Kennzahlen werden geladen">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="h-56 animate-pulse rounded-card bg-primary-soft md:col-span-2" />
        <div className="h-56 animate-pulse rounded-card border border-border bg-surface-muted" />
      </div>
      <div className="mt-4 h-40 animate-pulse rounded-card border border-border bg-surface-muted" />
    </div>
  );
}
