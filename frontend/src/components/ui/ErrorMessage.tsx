import { AlertCircle, Info, RotateCcw, TriangleAlert } from "lucide-react";

export type MessageVariant = "error" | "warning" | "info";

interface ErrorMessageProps {
  title?: string;
  message: string;
  hint?: string;
  code?: string;
  variant?: MessageVariant;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

const STYLES: Record<MessageVariant, { wrap: string; icon: string }> = {
  error: { wrap: "border-red-200 bg-red-50/80 text-red-900", icon: "bg-red-100 text-red-600" },
  warning: {
    wrap: "border-amber-200 bg-amber-50/80 text-amber-900",
    icon: "bg-amber-100 text-amber-600",
  },
  info: { wrap: "border-line bg-sage/50 text-forest", icon: "bg-white text-jade" },
};

export function ErrorMessage({
  title,
  message,
  hint,
  code,
  variant = "error",
  onRetry,
  retryLabel = "Try again",
  className = "",
}: ErrorMessageProps) {
  const Icon = variant === "error" ? AlertCircle : variant === "warning" ? TriangleAlert : Info;
  const styles = STYLES[variant];

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-2xl border p-4 ${styles.wrap} ${className}`}
    >
      <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${styles.icon}`}>
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        {title && <p className="text-sm font-semibold">{title}</p>}
        <p className={`text-sm leading-relaxed ${title ? "mt-0.5 opacity-90" : ""}`}>{message}</p>
        {hint && <p className="mt-1 text-xs opacity-80">{hint}</p>}
        {onRetry && (
          <button type="button" onClick={onRetry} className="btn-secondary mt-3 !px-4 !py-2 text-xs">
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {retryLabel}
          </button>
        )}
        {code && <p className="mt-2 font-mono text-[10px] uppercase tracking-wider opacity-50">{code}</p>}
      </div>
    </div>
  );
}
