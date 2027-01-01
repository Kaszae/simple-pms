import { Link } from "react-router";
import type { DashboardSummary } from "./dashboard.api";

// Abreisen heute: nur die Anzahl der Zimmer, die frei werden (Personen stehen auf der Abreisen-Seite).
export default function DeparturesCard({ departures, linkSearch }: { departures: DashboardSummary["departures"]; linkSearch: string }) {
  return (
    <section aria-label="Abreisen heute" className="flex h-full flex-col rounded-card border border-border bg-surface p-6">
      <h2 className="text-lg font-semibold">Abreisen heute</h2>
      <p className="mt-2 text-3xl font-semibold">{departures.rooms}</p>
      <p className="text-muted">{departures.rooms === 1 ? "Zimmer wird frei" : "Zimmer werden frei"}</p>
      <div className="mt-auto pt-6">
        <Link to={`/departures${linkSearch}`} className="text-sm font-semibold text-primary hover:underline">
          Zimmerliste öffnen
        </Link>
      </div>
    </section>
  );
}
