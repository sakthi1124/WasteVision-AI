import { Leaf } from "lucide-react";

interface EnvironmentalImpactCardProps {
  text: string;
}

export function EnvironmentalImpactCard({ text }: EnvironmentalImpactCardProps) {
  if (!text.trim()) return null;

  return (
    <section className="rounded-3xl bg-forest p-5 text-white sm:p-6" aria-labelledby="impact-heading">
      <div className="flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-lime">
          <Leaf className="h-4 w-4" aria-hidden="true" />
        </span>
        <h3 id="impact-heading" className="font-display text-base font-semibold text-white">
          Why this matters
        </h3>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-white/80">{text}</p>
      <p className="mt-3 text-[11px] text-white/45">
        General environmental context from the AI — not a verified statistic.
      </p>
    </section>
  );
}
