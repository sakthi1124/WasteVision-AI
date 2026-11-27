import type { WasteAnalysis } from "../types";

export function makeAnalysis(overrides: Partial<WasteAnalysis> = {}): WasteAnalysis {
  return {
    item_name: "Plastic water bottle",
    description: "An empty transparent plastic bottle",
    material: "Likely PET plastic",
    material_certainty: "high",
    waste_category: "plastic",
    recyclability: "potentially_recyclable",
    reusability: "reusable_if_clean_and_safe",
    compostable: false,
    hazardous: false,
    hazard_status: "none",
    confidence: 0.91,
    uncertain: false,
    disposal_steps: [
      "Empty the bottle",
      "Remove the cap if local rules require separation",
      "Rinse if necessary",
      "Place it in the appropriate recycling collection",
    ],
    preparation: "Remove remaining liquid",
    environmental_impact:
      "Plastic bottles can persist in the environment when improperly discarded.",
    warnings: [],
    local_guidance_note: "Check your local waste collection rules.",
    multiple_items: [],
    follow_up_question: null,
    ...overrides,
  };
}
