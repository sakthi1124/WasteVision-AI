import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Camera,
  Check,
  Copy,
  Droplets,
  MapPin,
  Recycle,
  RefreshCw,
  Share2,
  ShieldAlert,
  Sprout,
} from "lucide-react";
import { useState } from "react";

import { categoryMeta } from "../data/categories";
import type { WasteAnalysis } from "../types";
import {
  CERTAINTY_LABEL,
  RECYCLABILITY_LABEL,
  REUSABILITY_LABEL,
  buildShareText,
  formatConfidence,
} from "../utils/format";
import { DisposalSteps } from "./DisposalSteps";
import { EnvironmentalImpactCard } from "./EnvironmentalImpactCard";
import { UncertaintyAlert } from "./UncertaintyAlert";
import { WasteCategoryBadge } from "./WasteCategoryBadge";

interface AnalysisResultProps {
  analysis: WasteAnalysis;
  imageUrl?: string | null;
  region?: string;
  onScanAnother: () => void;
  onRetake?: () => void;
  onSave?: () => void;
  saved?: boolean;
}

function hazardLabel(analysis: WasteAnalysis): string {
  if (analysis.hazard_status === "hazardous" || analysis.hazardous) return "Potentially hazardous";
  if (analysis.hazard_status === "caution") return "Handle with caution";
  return "No hazard flagged";
}

export function AnalysisResult({
  analysis,
  imageUrl,
  region,
  onScanAnother,
  onRetake,
  onSave,
  saved = false,
}: AnalysisResultProps) {
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [showGuidance, setShowGuidance] = useState(false);

  const meta = categoryMeta(analysis.waste_category);

  const copyInstructions = async () => {
    const text = buildShareText(analysis);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setNotice(null);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setNotice("Clipboard access was blocked. You can select the steps and copy them manually.");
    }
  };

  const shareResult = async () => {
    const text = buildShareText(analysis);
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: `${analysis.item_name} — WasteVision AI`, text });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    await copyInstructions();
    setNotice((current) => current ?? "Sharing is unavailable here — the result was copied instead.");
  };

  const facts = [
    {
      icon: Recycle,
      label: "Recycling",
      value: RECYCLABILITY_LABEL[analysis.recyclability],
      tone:
        analysis.recyclability === "recyclable" || analysis.recyclability === "potentially_recyclable"
          ? "text-pine"
          : "text-ink/80",
    },
    {
      icon: RefreshCw,
      label: "Reuse",
      value: REUSABILITY_LABEL[analysis.reusability],
      tone: analysis.reusability === "reusable" ? "text-pine" : "text-ink/80",
    },
    {
      icon: Sprout,
      label: "Composting",
      value: analysis.compostable ? "Suitable for composting" : "Not recommended",
      tone: analysis.compostable ? "text-pine" : "text-ink/80",
    },
    {
      icon: ShieldAlert,
      label: "Hazard",
      value: hazardLabel(analysis),
      tone: analysis.hazardous ? "text-red-700" : "text-ink/80",
    },
  ];

  return (
    <div className="animate-fade-up space-y-4">
      {analysis.uncertain && (
        <UncertaintyAlert
          question={analysis.follow_up_question}
          onRetake={onRetake}
          onViewGuidance={
            analysis.disposal_steps.length > 0 && !showGuidance
              ? () => setShowGuidance(true)
              : undefined
          }
        />
      )}

      <article className="card overflow-hidden">
        <div className="grid gap-0 md:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
          <div className="relative bg-sage/40 md:h-full">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={analysis.item_name}
                className="h-56 w-full object-cover md:h-full md:min-h-[260px]"
              />
            ) : (
              <div className="flex h-56 w-full items-center justify-center md:h-full md:min-h-[260px]">
                <Camera className="h-10 w-10 text-forest/20" aria-hidden="true" />
              </div>
            )}
            <span className={`absolute left-3 top-3 h-2 w-2 rounded-full ${meta.dotClass}`} />
          </div>

          <div className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <WasteCategoryBadge category={analysis.waste_category} />
              <span className="pill bg-sage/70 text-pine">{CERTAINTY_LABEL[analysis.material_certainty]}</span>
              {analysis.uncertain && (
                <span className="pill bg-amber-100 text-amber-800">Uncertain result</span>
              )}
            </div>

            <h2 className="mt-3 text-2xl font-semibold sm:text-3xl">{analysis.item_name}</h2>
            {analysis.description && (
              <p className="mt-1.5 text-sm leading-relaxed text-ink/65">{analysis.description}</p>
            )}

            <div className="mt-4 rounded-2xl bg-surface/80 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-ink/50">
                Estimated material
              </p>
              <p className="mt-0.5 text-sm font-medium text-ink/85">{analysis.material}</p>
            </div>

            <dl className="mt-4 grid gap-2 sm:grid-cols-2">
              {facts.map((fact) => (
                <div
                  key={fact.label}
                  className="flex items-start gap-2.5 rounded-2xl border border-line/70 p-3"
                >
                  <fact.icon className={`mt-0.5 h-4 w-4 shrink-0 ${fact.tone}`} aria-hidden="true" />
                  <div className="min-w-0">
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink/45">
                      {fact.label}
                    </dt>
                    <dd className={`text-sm font-medium ${fact.tone}`}>{fact.value}</dd>
                  </div>
                </div>
              ))}
            </dl>

            {analysis.confidence !== null && (
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-ink/60">AI self-reported confidence</span>
                  <span className="font-semibold text-ink/70">{formatConfidence(analysis.confidence)}</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
                  <div
                    className="h-full rounded-full bg-jade"
                    style={{ width: `${Math.round((analysis.confidence ?? 0) * 100)}%` }}
                  />
                </div>
                <p className="mt-1 text-[11px] text-ink/45">
                  This is the model&apos;s own estimate, not a calibrated probability.
                </p>
              </div>
            )}
          </div>
        </div>
      </article>

      {analysis.warnings.length > 0 && (
        <section className="rounded-3xl border border-red-200 bg-red-50/80 p-5" aria-label="Safety warnings">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-red-900">Safety first</h3>
              <ul className="mt-2 space-y-1.5">
                {analysis.warnings.map((warning) => (
                  <li key={warning} className="flex gap-2 text-sm text-red-900/80">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-red-400" />
                    {warning}
                  </li>
                ))}
              </ul>
              {analysis.hazardous && (
                <p className="mt-2 text-xs text-red-900/70">
                  Do not place this item in an ordinary household bin. Follow official disposal
                  instructions for hazardous materials.
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {analysis.preparation && (
        <section className="flex items-start gap-3 rounded-3xl border border-line/80 bg-white p-5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
            <Droplets className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-sm font-semibold">Before you dispose of it</h3>
            <p className="mt-0.5 text-sm leading-relaxed text-ink/70">{analysis.preparation}</p>
          </div>
        </section>
      )}

      {!analysis.uncertain || showGuidance ? (
        <DisposalSteps steps={analysis.disposal_steps} uncertain={analysis.uncertain} />
      ) : (
        <section className="card p-5 text-sm text-ink/60">
          Disposal guidance is hidden because the item could not be identified reliably.
        </section>
      )}

      <EnvironmentalImpactCard text={analysis.environmental_impact} />

      <section className="card flex items-start gap-3 p-5" aria-label="Local guidance">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sage text-pine">
          <MapPin className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <h3 className="text-sm font-semibold">Local disposal rules</h3>
          <p className="mt-0.5 text-sm leading-relaxed text-ink/70">{analysis.local_guidance_note}</p>
          <p className="mt-1 text-xs text-ink/45">
            {region ? `Selected region: ${region}.` : "No region selected."} Disposal rules vary by
            municipality — confirm with your local waste collection guidelines.
          </p>
        </div>
      </section>

      {analysis.multiple_items.length > 0 && (
        <section className="rounded-3xl border border-line/80 bg-white p-5">
          <h3 className="text-sm font-semibold">Other items detected</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {analysis.multiple_items.map((item) => (
              <span key={item} className="pill bg-surface text-ink/70">
                {item}
              </span>
            ))}
          </div>
        </section>
      )}

      {notice && <p className="text-xs text-ink/55">{notice}</p>}

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={onScanAnother} className="btn-primary">
          <Camera className="h-4 w-4" aria-hidden="true" />
          Scan another item
        </button>

        {onRetake && (
          <button type="button" onClick={onRetake} className="btn-secondary">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Retake image
          </button>
        )}

        <button type="button" onClick={() => void copyInstructions()} className="btn-secondary">
          {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
          {copied ? "Instructions copied" : "Copy instructions"}
        </button>

        {onSave && (
          <button
            type="button"
            onClick={onSave}
            disabled={saved}
            className="btn-secondary"
          >
            {saved ? (
              <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Bookmark className="h-4 w-4" aria-hidden="true" />
            )}
            {saved ? "Saved to history" : "Save to history"}
          </button>
        )}

        <button type="button" onClick={() => void shareResult()} className="btn-secondary">
          <Share2 className="h-4 w-4" aria-hidden="true" />
          Share result
        </button>
      </div>

      <p className="text-[11px] leading-relaxed text-ink/45">
        WasteVision AI provides best-effort guidance from a single photo. It is not an official
        recycling ruling and can be wrong — especially for dirty, damaged or multi-material items.
      </p>
    </div>
  );
}
