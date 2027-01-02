import type { FormEvent, ReactNode } from "react";
import Button from "../../../components/Button";

// Aufgeklapptes Formular auf der Detailseite (Zimmer ändern, hinzufügen, Anreise verschieben).
// "Abbrechen" und die Escape-Taste schließen es, ohne zu speichern.
interface Props {
  label: string;          // Name für Screenreader
  children: ReactNode;    // die Eingabefelder
  submitText: string;
  pending: boolean;
  error?: string | null;
  onSubmit: () => void;
  onCancel: () => void;
}

export default function FormPanel({ label, children, submitText, pending, error, onSubmit, onCancel }: Props) {
  function handleSubmit(event: FormEvent) {
    event.preventDefault(); // kein Neuladen der Seite
    onSubmit();
  }

  return (
    <form
      aria-label={label}
      onSubmit={handleSubmit}
      onKeyDown={(e) => e.key === "Escape" && onCancel()}
      noValidate // Prüfung machen wir selbst, mit verständlichen Meldungen
      className="mt-3 rounded-control bg-surface-muted p-3"
    >
      <div className="flex flex-wrap items-end gap-4">{children}</div>
      {error && (
        <p role="alert" className="mt-2 text-sm font-medium text-danger">
          {error}
        </p>
      )}
      <div className="mt-3 flex gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Speichert …" : submitText}
        </Button>
        <Button variant="secondary" onClick={onCancel} disabled={pending}>
          Abbrechen
        </Button>
      </div>
    </form>
  );
}
