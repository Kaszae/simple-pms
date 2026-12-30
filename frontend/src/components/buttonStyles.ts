// Aussehen der Buttons an einer Stelle, damit auch Links wie Buttons aussehen können
// (z. B. "+ Neue Buchung" in der Kopfzeile). Farben kommen aus dem Theme.
export type ButtonVariant = "primary" | "secondary" | "danger";

const base =
  "inline-flex items-center justify-center rounded-control px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:bg-disabled disabled:text-muted";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active",
  secondary: "bg-surface text-foreground ring-1 ring-border hover:bg-surface-muted active:bg-border",
  danger: "bg-danger text-danger-foreground hover:bg-danger-hover active:bg-danger-active",
};

export function buttonClasses(variant: ButtonVariant = "primary", extra = ""): string {
  return `${base} ${variants[variant]} ${extra}`;
}
