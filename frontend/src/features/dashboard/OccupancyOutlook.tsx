import OutlookChart from "./OutlookChart";
import type { DayFigures } from "./dashboard.api";

// Teil 4 der Startseite: Auslastung der nächsten 7 Tage als Diagramm, beginnt mit heute (hervorgehoben).
// Die Zahlen kommen schon mit der Dashboard-Antwort, es gibt keine eigene Anfrage.
export default function OccupancyOutlook({ days, today }: { days: DayFigures[]; today: string }) {
  return (
    <section className="mt-4 rounded-card border border-border bg-surface">
      <div className="border-b border-border px-4 py-3">
        <h2 className="font-semibold">Auslastung</h2>
      </div>
      <div className="px-4 pt-4 pb-2">
        <OutlookChart days={days} today={today} />
      </div>
    </section>
  );
}
