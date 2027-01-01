import { Link } from "react-router";
import Alert from "../../components/Alert";
import { getErrorMessage } from "../../api/errors";
import { describeAuditEntry } from "../audit-log/describeAuditEntry";
import { useRecentChanges } from "../audit-log/useRecentChanges";
import { formatTimestamp } from "../../utils/format";

// Teil 5 der Startseite: die letzten Änderungen aus dem Audit-Log (wer hat wann was gemacht).
// Gilt für alle Hotels – der Hotelfilter wirkt hier bewusst nicht.
export default function RecentChanges() {
  const { data, isPending, isError, error } = useRecentChanges(10);

  return (
    <section className="mt-6 rounded-card border border-border bg-surface shadow-card">
      <div className="flex items-baseline justify-between gap-4 border-b border-border px-4 py-3">
        <h2 className="font-semibold">Zuletzt geändert</h2>
        <span className="text-sm text-muted">alle Hotels</span>
      </div>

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
        <ul className="divide-y divide-border">
          {data.map((entry) => {
            const { title, detail } = describeAuditEntry(entry);
            // Zur Buchung verlinken, solange es sie noch gibt (nicht bei Stornierungen)
            const bookingId = entry.entityType === "BOOKING" && entry.action !== "DELETE" ? entry.entityId : null;
            return (
              <li key={entry.id} className="flex items-baseline gap-4 px-4 py-2.5 text-sm">
                <time dateTime={entry.createdAt} className="w-24 shrink-0 tabular-nums text-muted">
                  {formatTimestamp(entry.createdAt)}
                </time>
                <div className="min-w-0 flex-1">
                  {bookingId ? (
                    <Link to={`/bookings/${bookingId}`} className="font-medium hover:text-primary hover:underline">
                      {title}
                    </Link>
                  ) : (
                    <span className="font-medium">{title}</span>
                  )}
                  {detail && <span className="text-muted"> · {detail}</span>}
                </div>
                <span className="shrink-0 text-xs text-muted">{entry.user.username}</span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
