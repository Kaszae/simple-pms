import type { ReactNode } from "react";
import Button from "../../../components/Button";

// Bestätigung direkt an der Stelle (statt Browser-Dialog), z. B. vor dem Stornieren.
// "Abbrechen" schließt sie wieder, ohne dass etwas passiert.
interface Props {
  label: string;           // Name für Screenreader, z. B. "Stornieren bestätigen"
  children: ReactNode;     // die Frage
  confirmText: string;     // z. B. "Stornieren"
  pending: boolean;
  error?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmPanel({ label, children, confirmText, pending, error, onConfirm, onCancel }: Props) {
  return (
    <div role="group" aria-label={label} className="mt-3 rounded-control bg-danger-soft p-3">
      <div className="text-sm">{children}</div>
      {error && (
        <p role="alert" className="mt-2 text-sm font-medium text-danger">
          {error}
        </p>
      )}
      <div className="mt-3 flex gap-2">
        <Button variant="danger" onClick={onConfirm} disabled={pending}>
          {pending ? "Wird storniert …" : confirmText}
        </Button>
        <Button variant="secondary" onClick={onCancel} disabled={pending}>
          Abbrechen
        </Button>
      </div>
    </div>
  );
}
