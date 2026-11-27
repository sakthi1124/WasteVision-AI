import { categoryMeta } from "../data/categories";
import type { WasteCategory } from "../types";

interface WasteCategoryBadgeProps {
  category: WasteCategory;
  className?: string;
}

export function WasteCategoryBadge({ category, className = "" }: WasteCategoryBadgeProps) {
  const meta = categoryMeta(category);
  return (
    <span className={`pill ${meta.badgeClass} ${className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} aria-hidden="true" />
      {meta.label}
    </span>
  );
}
