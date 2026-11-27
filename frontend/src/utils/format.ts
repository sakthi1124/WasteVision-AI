import type {
  MaterialCertainty,
  Recyclability,
  Reusability,
  WasteAnalysis,
} from "../types";
import { categoryMeta } from "../data/categories";

export const RECYCLABILITY_LABEL: Record<Recyclability, string> = {
  recyclable: "Recyclable",
  potentially_recyclable: "Potentially recyclable",
  not_recyclable: "Not recyclable",
  special_handling: "Special handling required",
  unknown: "Recycling status unclear",
};

export const REUSABILITY_LABEL: Record<Reusability, string> = {
  reusable: "Reusable",
  reusable_if_clean_and_safe: "Reusable if clean and safe",
  not_reusable: "Not designed for reuse",
  unknown: "Reuse potential unclear",
};

export const CERTAINTY_LABEL: Record<MaterialCertainty, string> = {
  high: "High certainty",
  medium: "Medium certainty",
  low: "Low certainty",
  unknown: "Material unconfirmed",
};

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Unknown date";
  return date.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatConfidence(value: number | null): string {
  if (value === null || Number.isNaN(value)) return "Not reported";
  return `${Math.round(value * 100)}%`;
}

export function disposalSummary(analysis: WasteAnalysis, maxSteps = 2): string {
  const steps = analysis.disposal_steps.slice(0, maxSteps);
  if (steps.length === 0) {
    return analysis.uncertain
      ? "AI could not confirm this item — retake the photo for guidance."
      : "No disposal steps were returned.";
  }
  return steps.join(" · ");
}

export function buildShareText(analysis: WasteAnalysis): string {
  const lines = [
    `${analysis.item_name} — ${categoryMeta(analysis.waste_category).label}`,
    `Material: ${analysis.material}`,
    `Recycling: ${RECYCLABILITY_LABEL[analysis.recyclability]}`,
  ];
  if (analysis.hazardous) lines.push("⚠️ Handle with care — potentially hazardous.");
  if (analysis.disposal_steps.length > 0) {
    lines.push("", "Disposal steps:");
    analysis.disposal_steps.forEach((step, index) => lines.push(`${index + 1}. ${step}`));
  }
  lines.push("", "Analysed with WasteVision AI. Check your local waste guidelines.");
  return lines.join("\n");
}
