import type { ButtonHTMLAttributes } from "react";

// Wiederverwendbarer Button. Farben kommen aus dem Theme (src/styles/theme.css).
// primary = Hauptaktion, secondary = Nebenaktion, danger = Löschen/Stornieren
type Variant = "primary" | "secondary" | "danger";

const variants: Record<Variant, string> = {
  primary: "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active",
  secondary: "bg-surface text-foreground ring-1 ring-border hover:bg-surface-muted active:bg-border",
  danger: "bg-danger text-danger-foreground hover:bg-danger-hover active:bg-danger-active",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export default function Button({ variant = "primary", className = "", type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center rounded-control px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:bg-disabled disabled:text-muted ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
