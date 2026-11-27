import type { WasteCategory } from "../types";

export interface CategoryMeta {
  label: string;
  blurb: string;
  badgeClass: string;
  dotClass: string;
}

export const CATEGORY_META: Record<WasteCategory, CategoryMeta> = {
  plastic: {
    label: "Plastic",
    blurb: "Bottles, containers, packaging and films",
    badgeClass: "bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200",
    dotClass: "bg-sky-500",
  },
  paper: {
    label: "Paper",
    blurb: "Sheets, newspapers, envelopes and printouts",
    badgeClass: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200",
    dotClass: "bg-amber-500",
  },
  cardboard: {
    label: "Cardboard",
    blurb: "Boxes, cartons and corrugated packaging",
    badgeClass: "bg-orange-50 text-orange-700 ring-1 ring-inset ring-orange-200",
    dotClass: "bg-orange-500",
  },
  glass: {
    label: "Glass",
    blurb: "Jars, bottles and broken glassware",
    badgeClass: "bg-cyan-50 text-cyan-700 ring-1 ring-inset ring-cyan-200",
    dotClass: "bg-cyan-500",
  },
  metal: {
    label: "Metal",
    blurb: "Cans, tins, foil and scrap metal",
    badgeClass: "bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-300",
    dotClass: "bg-slate-500",
  },
  organic: {
    label: "Organic waste",
    blurb: "Food scraps, peels and garden trimmings",
    badgeClass: "bg-lime/30 text-forest ring-1 ring-inset ring-lime/60",
    dotClass: "bg-lime-600",
  },
  e_waste: {
    label: "Electronic waste",
    blurb: "Devices, cables, chargers and components",
    badgeClass: "bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200",
    dotClass: "bg-indigo-500",
  },
  batteries: {
    label: "Batteries",
    blurb: "Single-use and rechargeable cells",
    badgeClass: "bg-red-50 text-red-700 ring-1 ring-inset ring-red-200",
    dotClass: "bg-red-500",
  },
  textile: {
    label: "Textile",
    blurb: "Clothing, fabric offcuts and shoes",
    badgeClass: "bg-fuchsia-50 text-fuchsia-700 ring-1 ring-inset ring-fuchsia-200",
    dotClass: "bg-fuchsia-500",
  },
  wood: {
    label: "Wood",
    blurb: "Furniture, offcuts and treated timber",
    badgeClass: "bg-yellow-50 text-yellow-800 ring-1 ring-inset ring-yellow-200",
    dotClass: "bg-yellow-600",
  },
  medical: {
    label: "Medical waste",
    blurb: "Sharps, dressings and clinical items",
    badgeClass: "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200",
    dotClass: "bg-rose-500",
  },
  hazardous: {
    label: "Hazardous waste",
    blurb: "Chemicals, paints and solvents",
    badgeClass: "bg-red-100 text-red-800 ring-1 ring-inset ring-red-300",
    dotClass: "bg-red-700",
  },
  construction: {
    label: "Construction waste",
    blurb: "Rubble, tiles, cement and fixtures",
    badgeClass: "bg-stone-100 text-stone-700 ring-1 ring-inset ring-stone-300",
    dotClass: "bg-stone-500",
  },
  mixed_material: {
    label: "Mixed material",
    blurb: "Multi-layer packaging and composites",
    badgeClass: "bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-200",
    dotClass: "bg-teal-500",
  },
  general: {
    label: "General waste",
    blurb: "Household items with no separate stream",
    badgeClass: "bg-neutral-100 text-neutral-700 ring-1 ring-inset ring-neutral-300",
    dotClass: "bg-neutral-500",
  },
  unknown: {
    label: "Unclassified",
    blurb: "Material could not be confirmed",
    badgeClass: "bg-white text-ink/70 ring-1 ring-inset ring-line",
    dotClass: "bg-ink/40",
  },
};

/** Categories highlighted on the landing page. */
export const LANDING_CATEGORIES: WasteCategory[] = [
  "plastic",
  "paper",
  "cardboard",
  "glass",
  "metal",
  "organic",
  "e_waste",
  "batteries",
  "textile",
  "hazardous",
  "medical",
  "construction",
];

export const categoryMeta = (category: WasteCategory): CategoryMeta =>
  CATEGORY_META[category] ?? CATEGORY_META.unknown;
