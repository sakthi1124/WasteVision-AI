import { ListChecks } from "lucide-react";

interface DisposalStepsProps {
  steps: string[];
  uncertain?: boolean;
}

export function DisposalSteps({ steps, uncertain = false }: DisposalStepsProps) {
  return (
    <section aria-labelledby="disposal-heading" className="card p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage text-pine">
          <ListChecks className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <h3 id="disposal-heading" className="text-base font-semibold">
            How to dispose of it
          </h3>
          <p className="text-xs text-ink/55">Step by step, based on the visible material.</p>
        </div>
      </div>

      {steps.length === 0 ? (
        <p className="mt-4 rounded-2xl bg-sage/50 p-4 text-sm text-ink/70">
          {uncertain
            ? "No reliable disposal steps could be determined from this photo. Retake the image with better lighting and a closer view."
            : "No disposal steps were returned for this item."}
        </p>
      ) : (
        <ol className="mt-4 space-y-2.5">
          {steps.map((step, index) => (
            <li
              key={`${index}-${step}`}
              className="flex gap-3 rounded-2xl border border-line/70 bg-surface/60 p-3.5"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest text-[11px] font-bold text-lime">
                {index + 1}
              </span>
              <span className="text-sm leading-relaxed text-ink/80">{step}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
