import { Link } from "react-router";
import Alert from "../../../components/Alert";
import { getErrorMessage } from "../../../api/errors";
import { formatTimestamp } from "../../../utils/format";
import { describeAuditEntry } from "../../audit-log/describeAuditEntry";
import { BOOKING_HISTORY_LIMIT, useBookingHistory } from "../../audit-log/useBookingHistory";

// Verlauf dieser Buchung: was wurde wann von wem geändert – an der Buchung und an ihren Zimmern,
// neueste zuerst. Den Verlauf aller Buchungen gibt es unter "Verlauf" in der Seitenleiste.
export default function BookingHistory({ bookingId }: { bookingId: string }) {
  const { data, isPending, isError, error } = useBookingHistory(bookingId);

  return (
    <section aria-label="Verlauf dieser Buchung" className="rounded-card border border-border bg-surface">
      <h2 className="border-b border-border px-4 py-3 font-semibold">Verlauf</h2>

      {isError && (
        <div className="p-4">
          <Alert>{getErrorMessage(error)}</Alert>
        </div>
      )}
      {isPending && !isError && (
        <div className="p-4" aria-busy="true" aria-label="Verlauf wird geladen">
          <div className="h-6 animate-pulse rounded-control bg-surface-muted" />
        </div>
      )}
      {data && data.length === 0 && <p className="px-4 py-3 text-sm text-muted">Noch keine Änderungen.</p>}

      {data && data.length > 0 && (
        <ol className="divide-y divide-border text-sm">
          {data.map((entry) => {
            const { title, rooms, previousPerson } = describeAuditEntry(entry);
            // Bei einem einzelnen Zimmer steht dabei, welches; beim Bucherwechsel, wer es vorher war
            const detail = entry.entityType === "RESERVATION" ? rooms : previousPerson ? `vorher ${previousPerson}` : "";
            return (
              <li key={entry.id} className="flex flex-wrap items-baseline gap-x-4 gap-y-0.5 px-4 py-2.5">
                <time dateTime={entry.createdAt} className="w-32 shrink-0 tabular-nums text-muted">
                  {formatTimestamp(entry.createdAt)}
                </time>
                <span className="font-medium">{title}</span>
                {detail && <span className="text-muted">{detail}</span>}
                <span className="ml-auto text-muted">{entry.user.username}</span>
              </li>
            );
          })}
        </ol>
      )}

      {data && data.length === BOOKING_HISTORY_LIMIT && (
        <p className="border-t border-border px-4 py-3 text-sm text-muted">
          Das sind die letzten {BOOKING_HISTORY_LIMIT} Änderungen. Ältere stehen im{" "}
          <Link to="/history" className="font-medium text-primary hover:underline">
            Verlauf
          </Link>
          .
        </p>
      )}
    </section>
  );
}
