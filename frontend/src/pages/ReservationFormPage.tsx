import { useParams } from "react-router";

// Seite: Reservierung anlegen (/reservations/new) oder bearbeiten (/reservations/:id).
// Ein Formular für beides: Gibt es eine id in der Adresse, wird bearbeitet.
export default function ReservationFormPage() {
  const { id } = useParams();
  const isEdit = id !== undefined;

  return (
    <main>
      <h1>{isEdit ? "Reservierung bearbeiten" : "Neue Reservierung"}</h1>
      <p>Formular folgt.</p>
    </main>
  );
}
