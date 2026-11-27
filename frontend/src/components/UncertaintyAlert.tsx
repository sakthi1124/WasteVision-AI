import { HelpCircle, RefreshCw } from "lucide-react";

interface UncertaintyAlertProps {
  question?: string | null;
  onRetake?: () => void;
  onViewGuidance?: () => void;
}

export function UncertaintyAlert({ question, onRetake, onViewGuidance }: UncertaintyAlertProps) {
  return (
    <section
      role="status"
      className="rounded-3xl border border-amber-200 bg-amber-50/80 p-5"
      aria-labelledby="uncertainty-heading"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
          <HelpCircle className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h3 id="uncertainty-heading" className="text-sm font-semibold text-amber-900">
            This result is uncertain
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-amber-900/80">
            {question ||
              "The material could not be confirmed from this photo. A clearer, closer image will give you more reliable guidance."}
          </p>
          <p className="mt-1 text-xs text-amber-900/70">
            Do not treat these suggestions as confirmed recycling instructions.
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            {onRetake && (
              <button type="button" onClick={onRetake} className="btn-primary !px-4 !py-2 text-xs">
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Retake image
              </button>
            )}
            {onViewGuidance && (
              <button
                type="button"
                onClick={onViewGuidance}
                className="btn-secondary !border-amber-300 !bg-white/70 !px-4 !py-2 text-xs"
              >
                Show cautious guidance
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
