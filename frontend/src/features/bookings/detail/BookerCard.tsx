import type { Booker } from "../bookings.api";

// Der Bucher mit Kontaktdaten (Telefon und E-Mail direkt anklickbar)
export default function BookerCard({ booker }: { booker: Booker }) {
  return (
    <section aria-label="Bucher" className="rounded-card border border-border bg-surface p-4">
      <h2 className="text-sm font-medium text-muted">Bucher</h2>
      <p className="mt-1 font-semibold">
        {booker.firstName} {booker.lastName}
      </p>
      {booker.phone && (
        <a href={`tel:${booker.phone}`} className="mt-1 block text-sm text-primary hover:underline">
          {booker.phone}
        </a>
      )}
      {booker.email && (
        <a href={`mailto:${booker.email}`} className="block break-all text-sm text-primary hover:underline">
          {booker.email}
        </a>
      )}
    </section>
  );
}
