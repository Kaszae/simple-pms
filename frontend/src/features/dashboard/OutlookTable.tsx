import { formatShortDay } from "../../utils/format";
import type { DayFigures } from "./dashboard.api";

// Teil 4 der Startseite: Ausblick auf die nächsten 7 Tage, beginnt mit heute (hervorgehoben).
// Die Zahlen kommen schon mit der Dashboard-Antwort, es gibt keine eigene Anfrage.
export default function OutlookTable({ days, today }: { days: DayFigures[]; today: string }) {
  return (
    <section className="mt-6 rounded-card border border-border bg-surface shadow-card">
      <div className="border-b border-border px-4 py-3">
        <h2 className="font-semibold">Ausblick 7 Tage</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-muted text-xs font-medium uppercase tracking-wide text-muted">
            <tr>
              <th scope="col" className="px-4 py-2">Tag</th>
              <th scope="col" className="px-4 py-2 text-right">Anreisen</th>
              <th scope="col" className="px-4 py-2 text-right">Abreisen</th>
              <th scope="col" className="px-4 py-2 text-right">Belegt</th>
              <th scope="col" className="w-2/5 px-4 py-2">Auslastung</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {days.map((day) => {
              const isToday = day.date === today;
              return (
                <tr key={day.date} className={isToday ? "bg-today" : undefined} aria-current={isToday ? "date" : undefined}>
                  <td className="whitespace-nowrap px-4 py-2.5">
                    <span className={isToday ? "font-semibold" : undefined}>{formatShortDay(day.date)}</span>
                    {isToday && <span className="ml-2 text-xs font-medium text-muted">Heute</span>}
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{day.arrivals.rooms}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{day.departures.rooms}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{day.inHouse.rooms}</td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-muted">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(day.occupancyPercent, 100)}%` }} />
                      </div>
                      <span className="w-10 shrink-0 text-right tabular-nums text-muted">{day.occupancyPercent} %</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
