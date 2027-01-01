import { Link } from "react-router";
import Alert from "../../components/Alert";
import { getErrorMessage } from "../../api/errors";
import { describeAuditEntry } from "./describeAuditEntry";
import { useRecentChanges } from "./useRecentChanges";
import { formatTimestamp } from "../../utils/format";

// Die letzten Änderungen aus dem Audit-Log (wer hat wann was gemacht), Seite /changes.
// Als Tabelle, damit Uhrzeit, Änderung, Gast, Zimmer und Benutzer sauber untereinander stehen.
// Gilt für alle Hotels – ein Eintrag lässt sich nicht sauber einem Hotel zuordnen.
export default function RecentChangesList({ limit }: { limit: number }) {
  const { data, isPending, isError, error } = useRecentChanges(limit);

  return (
    <section aria-label="Änderungen" className="rounded-card border border-border bg-surface">
      {isError && (
        <div className="p-4">
          <Alert>{getErrorMessage(error)}</Alert>
        </div>
      )}

      {isPending && !isError && (
        <div className="space-y-2 p-4" aria-busy="true" aria-label="Änderungen werden geladen">
          <div className="h-6 animate-pulse rounded-control bg-surface-muted" />
          <div className="h-6 animate-pulse rounded-control bg-surface-muted" />
        </div>
      )}

      {data && data.length === 0 && <p className="px-4 py-6 text-sm text-muted">Noch keine Änderungen.</p>}

      {data && data.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-muted text-sm font-medium text-muted">
              <tr>
                <th scope="col" className="w-28 px-4 py-2">Uhrzeit</th>
                <th scope="col" className="px-4 py-2">Änderung</th>
                <th scope="col" className="px-4 py-2">Gast</th>
                <th scope="col" className="px-4 py-2">Zimmer</th>
                <th scope="col" className="px-4 py-2">Benutzer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.map((entry) => {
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
          </table>
        </div>
      )}
    </section>
  );
}
