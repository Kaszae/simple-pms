import { Link } from "react-router";
import Alert from "../../components/Alert";
import Button from "../../components/Button";
import { getErrorMessage } from "../../api/errors";
import { formatTimestamp } from "../../utils/format";
import { describeAuditEntry } from "./describeAuditEntry";
import { groupByWeek } from "./groupByWeek";
import { useHistory } from "./useHistory";

// Verlauf: alle Änderungen aus dem Audit-Log (wer hat wann was gemacht), nach Wochen gruppiert.
// Unten "Ältere laden" für die nächsten 50 Einträge.
// Gilt für alle Hotels – ein Eintrag lässt sich nicht sauber einem Hotel zuordnen.
export default function HistoryList() {
  const { data, isPending, isError, error, fetchNextPage, hasNextPage, isFetchingNextPage } = useHistory();
  const entries = data?.pages.flat() ?? [];
  const weeks = groupByWeek(entries);

  return (
    <section aria-label="Verlauf" className="rounded-card border border-border bg-surface">
      {isError && (
        <div className="p-4">
          <Alert>{getErrorMessage(error)}</Alert>
        </div>
      )}

      {isPending && !isError && (
        <div className="space-y-2 p-4" aria-busy="true" aria-label="Verlauf wird geladen">
          <div className="h-6 animate-pulse rounded-control bg-surface-muted" />
          <div className="h-6 animate-pulse rounded-control bg-surface-muted" />
        </div>
      )}

      {data && entries.length === 0 && <p className="px-4 py-6 text-sm text-muted">Noch keine Änderungen.</p>}

      {entries.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-sm text-muted">
              <tr>
                <th scope="col" className="w-40 px-4 py-2 font-medium">Zeitpunkt</th>
                <th scope="col" className="px-4 py-2 font-medium">Änderung</th>
                <th scope="col" className="px-4 py-2 font-medium">Gast</th>
                <th scope="col" className="px-4 py-2 font-medium">Zimmer</th>
                <th scope="col" className="px-4 py-2 font-medium">Benutzer</th>
              </tr>
            </thead>
            {weeks.map((week) => (
              // Eine Woche = ein eigener Tabellenkörper mit Überschriftszeile
              <tbody key={week.key} className="divide-y divide-border border-t border-border">
                <tr className="bg-surface-muted">
                  <th scope="colgroup" colSpan={5} className="px-4 py-2.5">
                    <span className="text-base font-semibold">{week.label}</span>
                    <span className="ml-3 font-normal text-muted">{week.detail}</span>
                  </th>
                </tr>
                {week.entries.map((entry) => {
                  const { title, person, rooms } = describeAuditEntry(entry);
                  // Zur Buchung verlinken, solange es sie noch gibt (nicht bei Stornierungen)
                  const bookingId = entry.entityType === "BOOKING" && entry.action !== "DELETE" ? entry.entityId : null;
                  return (
                    <tr key={entry.id}>
                      <td className="whitespace-nowrap px-4 py-2.5 tabular-nums text-muted">
                        <time dateTime={entry.createdAt}>{formatTimestamp(entry.createdAt)}</time>
                      </td>
                      <td className="px-4 py-2.5 font-medium">
                        {bookingId ? (
                          <Link to={`/bookings/${bookingId}`} className="hover:text-primary hover:underline">
                            {title}
                          </Link>
                        ) : (
                          title
                        )}
                      </td>
                      <td className="px-4 py-2.5">{person || <span className="text-muted">–</span>}</td>
                      <td className="px-4 py-2.5">{rooms || <span className="text-muted">–</span>}</td>
                      <td className="px-4 py-2.5 text-muted">{entry.user.username}</td>
                    </tr>
                  );
                })}
              </tbody>
            ))}
          </table>
        </div>
      )}

      {/* Nächste Seite: nur solange es noch ältere Einträge geben kann */}
      {entries.length > 0 && (
        <div className="border-t border-border px-4 py-3">
          {hasNextPage ? (
            <Button variant="secondary" onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
              {isFetchingNextPage ? "Lädt …" : "Ältere laden"}
            </Button>
          ) : (
            <p className="text-sm text-muted">Keine älteren Einträge.</p>
          )}
        </div>
      )}
    </section>
  );
}
