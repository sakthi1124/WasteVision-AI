import { ScanLine, X } from "lucide-react";
import { useEffect, useState } from "react";

const MESSAGES = [
  "Examining the waste item...",
  "Identifying visible materials...",
  "Checking disposal options...",
  "Preparing your waste report...",
];

interface LoadingAnimationProps {
  onCancel?: () => void;
}

export function LoadingAnimation({ onCancel }: LoadingAnimationProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % MESSAGES.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center rounded-3xl bg-sage/40 px-6 py-14 text-center">
      <div className="relative flex h-20 w-20 items-center justify-center">
        <span className="absolute inset-0 rounded-full bg-jade/20 animate-pulse-ring" />
        <span className="absolute inset-3 rounded-full bg-jade/20 animate-pulse-ring [animation-delay:0.6s]" />
        <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-forest text-lime shadow-soft">
          <ScanLine className="h-6 w-6" aria-hidden="true" />
        </span>
      </div>

      <p className="mt-6 text-base font-semibold text-forest" aria-live="polite">
        {MESSAGES[index]}
      </p>
      <p className="mt-1 text-sm text-ink/55">Gemini is reviewing your image. This usually takes a few seconds.</p>

      {onCancel && (
        <button type="button" onClick={onCancel} className="btn-ghost mt-5 !px-4 !py-2 text-xs">
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          Cancel analysis
        </button>
      )}
    </div>
  );
}
