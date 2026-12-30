import { useParams } from "react-router";

// Seite: Reservierung anlegen (/reservations/new) oder bearbeiten (/reservations/:id).
// Ein Formular für beides: Gibt es eine id in der Adresse, wird bearbeitet.
export default function ReservationFormPage() {
  const { id } = useParams();
  const isEdit = id !== undefined;

  return (
    <main className="p-6">
      <h1 className="text-2xl font-semibold">{isEdit ? "Reservierung bearbeiten" : "Neue Reservierung"}</h1>
      <p className="mt-2 text-sm text-muted">Formular folgt.</p>
    </main>
  );
}
