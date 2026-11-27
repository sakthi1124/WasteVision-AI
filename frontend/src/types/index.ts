/** Types mirroring the validated backend response models. */

export type MaterialCertainty = "high" | "medium" | "low" | "unknown";

export type WasteCategory =
  | "plastic"
  | "paper"
  | "cardboard"
  | "glass"
  | "metal"
  | "organic"
  | "e_waste"
  | "batteries"
  | "textile"
  | "wood"
  | "medical"
  | "hazardous"
  | "construction"
  | "mixed_material"
  | "general"
  | "unknown";

export type Recyclability =
  | "recyclable"
  | "potentially_recyclable"
  | "not_recyclable"
  | "special_handling"
  | "unknown";

export type Reusability =
  | "reusable"
  | "reusable_if_clean_and_safe"
  | "not_reusable"
  | "unknown";

export type HazardStatus = "none" | "caution" | "hazardous";

export interface WasteAnalysis {
  item_name: string;
  description: string;
  material: string;
  material_certainty: MaterialCertainty;
  waste_category: WasteCategory;
  recyclability: Recyclability;
  reusability: Reusability;
  compostable: boolean;
  hazardous: boolean;
  hazard_status: HazardStatus;
  confidence: number | null;
  uncertain: boolean;
  disposal_steps: string[];
  preparation: string;
  environmental_impact: string;
  warnings: string[];
  local_guidance_note: string;
  multiple_items: string[];
  follow_up_question: string | null;
}

export interface ApiErrorBody {
  success: false;
  error: {
    code: string;
    message: string;
    retryable: boolean;
  };
}

export interface AnalyzeSuccess {
  success: true;
  analysis: WasteAnalysis;
}

export interface AppConfig {
  app_name: string;
  version: string;
  supported_formats: string[];
  max_upload_size_mb: number;
  max_upload_size_bytes: number;
  max_image_dimension: number;
  default_region: string;
  enabled_features: Record<string, boolean>;
  disclaimer: string;
}

export interface RegionSelection {
  country: string;
  state: string;
  city: string;
}

export interface ScanHistoryEntry {
  id: string;
  createdAt: string;
  region?: string;
  analysis: WasteAnalysis;
}

export type ScanSource = "camera" | "upload";
