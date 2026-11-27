import { Loader2 } from "lucide-react";
import type { ReactNode } from "react";

interface ScanButtonProps {
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  variant?: "primary" | "lime" | "secondary";
  loading?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
  fullWidth?: boolean;
  className?: string;
}

const VARIANT_CLASS = {
  primary: "btn-primary",
  lime: "btn-lime",
  secondary: "btn-secondary",
} as const;

export function ScanButton({
  children,
  onClick,
  type = "button",
  variant = "primary",
  loading = false,
  disabled = false,
  icon,
  fullWidth = false,
  className = "",
}: ScanButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      aria-busy={loading}
      className={`${VARIANT_CLASS[variant]} ${fullWidth ? "w-full" : ""} ${className}`}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        icon
      )}
      {children}
    </button>
  );
}
