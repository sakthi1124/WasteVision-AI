import { Leaf } from "lucide-react";
import { Link } from "react-router-dom";

interface LogoProps {
  compact?: boolean;
}

export function Logo({ compact = false }: LogoProps) {
  return (
    <Link to="/" className="group inline-flex items-center gap-2.5" aria-label="WasteVision AI home">
      <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-forest text-lime shadow-soft transition-transform duration-200 group-hover:-translate-y-0.5">
        <Leaf className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
      </span>
      {!compact && (
        <span className="font-display text-lg font-semibold tracking-tight text-forest">
          Waste<span className="text-jade">Vision</span>{" "}
          <span className="text-ink/40">AI</span>
        </span>
      )}
    </Link>
  );
}
