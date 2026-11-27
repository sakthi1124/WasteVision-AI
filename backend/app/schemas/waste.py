"""Validated data models for waste analysis.

The Gemini response is parsed into :class:`WasteAnalysis`, which constrains
every enumerated value and normalises common variations returned by the model
(for example "E-Waste", "e waste" or "electronics"). Invalid payloads raise a
``ValidationError`` that the API layer turns into a controlled error response.
"""

from __future__ import annotations

import re
from enum import Enum

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

DEFAULT_GUIDANCE = (
    "Disposal rules vary by municipality. Check your local waste collection guidelines."
)


class MaterialCertainty(str, Enum):
    high = "high"
    medium = "medium"
    low = "low"
    unknown = "unknown"


class WasteCategory(str, Enum):
    plastic = "plastic"
    paper = "paper"
    cardboard = "cardboard"
    glass = "glass"
    metal = "metal"
    organic = "organic"
    e_waste = "e_waste"
    batteries = "batteries"
    textile = "textile"
    wood = "wood"
    medical = "medical"
    hazardous = "hazardous"
    construction = "construction"
    mixed_material = "mixed_material"
    general = "general"
    unknown = "unknown"


class Recyclability(str, Enum):
    recyclable = "recyclable"
    potentially_recyclable = "potentially_recyclable"
    not_recyclable = "not_recyclable"
    special_handling = "special_handling"
    unknown = "unknown"


class Reusability(str, Enum):
    reusable = "reusable"
    reusable_if_clean_and_safe = "reusable_if_clean_and_safe"
    not_reusable = "not_reusable"
    unknown = "unknown"


class HazardStatus(str, Enum):
    none = "none"
    caution = "caution"
    hazardous = "hazardous"


CATEGORY_ALIASES = {
    "ewaste": "e_waste",
    "e_waste_item": "e_waste",
    "electronics": "e_waste",
    "electronic": "e_waste",
    "electronic_waste": "e_waste",
    "electric_waste": "e_waste",
    "battery": "batteries",
    "battery_waste": "batteries",
    "hazardous_waste": "hazardous",
    "medical_waste": "medical",
    "construction_waste": "construction",
    "mixed": "mixed_material",
    "mixed_waste": "mixed_material",
    "mixed_material_packaging": "mixed_material",
    "general_waste": "general",
    "household_waste": "general",
    "organic_waste": "organic",
    "food_waste": "organic",
    "food": "organic",
    "compost": "organic",
    "paper_waste": "paper",
    "cardboard_waste": "cardboard",
    "glass_waste": "glass",
    "metal_waste": "metal",
    "plastic_waste": "plastic",
    "textile_waste": "textile",
    "cloth": "textile",
    "clothing": "textile",
    "wood_waste": "wood",
    "unclassified": "unknown",
    "other": "unknown",
}

RECYCLABILITY_ALIASES = {
    "yes": "recyclable",
    "no": "not_recyclable",
    "maybe": "potentially_recyclable",
    "conditional": "potentially_recyclable",
    "conditionally_recyclable": "potentially_recyclable",
    "not_known": "unknown",
    "special": "special_handling",
    "special_disposal": "special_handling",
    "requires_special_handling": "special_handling",
}

REUSABILITY_ALIASES = {
    "yes": "reusable",
    "no": "not_reusable",
    "maybe": "reusable_if_clean_and_safe",
    "conditional": "reusable_if_clean_and_safe",
    "conditionally_reusable": "reusable_if_clean_and_safe",
    "not_known": "unknown",
}

CERTAINTY_ALIASES = {
    "very_high": "high",
    "likely": "medium",
    "probable": "medium",
    "medium_low": "low",
    "possible": "low",
    "uncertain": "low",
    "none": "unknown",
}

HAZARD_ALIASES = {
    "yes": "hazardous",
    "no": "none",
    "low": "caution",
    "medium": "caution",
    "moderate": "caution",
    "high": "hazardous",
    "none": "none",
    "safe": "none",
}


def _key(value: object) -> str:
    return re.sub(r"[^a-z0-9]+", "_", str(value).strip().lower()).strip("_")


def normalise_enum(value: object, enum_cls, default, aliases: dict[str, str] | None = None):
    """Best-effort coercion of an AI-provided value into a known enum member."""

    if isinstance(value, enum_cls):
        return value
    if value is None or isinstance(value, bool):
        return default
    key = _key(value)
    key = (aliases or {}).get(key, key)
    for member in enum_cls:
        if member.value == key:
            return member
    return default


def _to_str_list(value: object) -> list[str]:
    if value is None:
        return []
    if isinstance(value, str):
        cleaned = value.strip()
        return [cleaned] if cleaned else []
    if isinstance(value, (list, tuple, set)):
        items: list[str] = []
        for entry in value:
            if isinstance(entry, str):
                text = entry.strip()
                if text:
                    items.append(text)
            elif isinstance(entry, dict):
                label = entry.get("name") or entry.get("item") or entry.get("description")
                if isinstance(label, str) and label.strip():
                    items.append(label.strip())
            elif entry is not None:
                text = str(entry).strip()
                if text:
                    items.append(text)
        return items
    return []


def _to_optional_str(value: object) -> str | None:
    if value is None:
        return None
    text = str(value).strip()
    return text or None


class WasteAnalysis(BaseModel):
    """The structured waste report returned to the frontend."""

    model_config = ConfigDict(extra="ignore", str_strip_whitespace=True)

    item_name: str = Field(min_length=1, max_length=160)
    description: str = Field(default="", max_length=1200)
    material: str = Field(default="Unknown material", max_length=300)
    material_certainty: MaterialCertainty = MaterialCertainty.unknown
    waste_category: WasteCategory = WasteCategory.unknown
    recyclability: Recyclability = Recyclability.unknown
    reusability: Reusability = Reusability.unknown
    compostable: bool = False
    hazardous: bool = False
    hazard_status: HazardStatus = HazardStatus.none
    confidence: float | None = Field(default=None, ge=0.0, le=1.0)
    uncertain: bool = False
    disposal_steps: list[str] = Field(default_factory=list, max_length=12)
    preparation: str = Field(default="", max_length=600)
    environmental_impact: str = Field(default="", max_length=1200)
    warnings: list[str] = Field(default_factory=list, max_length=8)
    local_guidance_note: str = Field(default=DEFAULT_GUIDANCE, max_length=400)
    multiple_items: list[str] = Field(default_factory=list, max_length=8)
    follow_up_question: str | None = Field(default=None, max_length=300)

    # -- field level normalisation -----------------------------------------
    @field_validator("material_certainty", mode="before")
    @classmethod
    def _certainty(cls, value: object) -> MaterialCertainty:
        return normalise_enum(value, MaterialCertainty, MaterialCertainty.unknown, CERTAINTY_ALIASES)

    @field_validator("waste_category", mode="before")
    @classmethod
    def _category(cls, value: object) -> WasteCategory:
        return normalise_enum(value, WasteCategory, WasteCategory.unknown, CATEGORY_ALIASES)

    @field_validator("recyclability", mode="before")
    @classmethod
    def _recyclability(cls, value: object) -> Recyclability:
        return normalise_enum(value, Recyclability, Recyclability.unknown, RECYCLABILITY_ALIASES)

    @field_validator("reusability", mode="before")
    @classmethod
    def _reusability(cls, value: object) -> Reusability:
        return normalise_enum(value, Reusability, Reusability.unknown, REUSABILITY_ALIASES)

    @field_validator("hazard_status", mode="before")
    @classmethod
    def _hazard_status(cls, value: object) -> HazardStatus:
        return normalise_enum(value, HazardStatus, HazardStatus.none, HAZARD_ALIASES)

    @field_validator("confidence", mode="before")
    @classmethod
    def _confidence(cls, value: object) -> float | None:
        if value is None or isinstance(value, bool):
            return None
        try:
            confidence = float(str(value).strip().rstrip("%"))
        except (TypeError, ValueError):
            return None
        if confidence > 1.0:
            confidence = confidence / 100.0
        return min(max(confidence, 0.0), 1.0)

    @field_validator("hazardous", "compostable", "uncertain", mode="before")
    @classmethod
    def _boolish(cls, value: object) -> bool:
        if isinstance(value, bool):
            return value
        if isinstance(value, (int, float)):
            return bool(value)
        if isinstance(value, str):
            return value.strip().lower() in {"true", "yes", "y", "1", "hazardous", "compostable"}
        return False

    @field_validator("disposal_steps", "warnings", "multiple_items", mode="before")
    @classmethod
    def _lists(cls, value: object) -> list[str]:
        return _to_str_list(value)

    @field_validator("follow_up_question", "material", "preparation", "description", mode="before")
    @classmethod
    def _strings(cls, value: object) -> object:
        if value is None:
            return value
        return value if isinstance(value, str) else str(value)

    @field_validator("item_name", mode="before")
    @classmethod
    def _item_name(cls, value: object) -> str:
        if isinstance(value, str) and value.strip():
            return value.strip()
        raise ValueError("item_name must be a non-empty string")

    @model_validator(mode="after")
    def _consistency(self) -> "WasteAnalysis":
        self.disposal_steps = [step.strip() for step in self.disposal_steps if step.strip()][:12]
        self.warnings = [item.strip() for item in self.warnings if item.strip()][:8]
        self.multiple_items = [item.strip() for item in self.multiple_items if item.strip()][:8]

        if self.hazardous and self.hazard_status == HazardStatus.none:
            self.hazard_status = HazardStatus.hazardous
        if self.hazard_status == HazardStatus.hazardous:
            self.hazardous = True

        if not self.local_guidance_note.strip():
            self.local_guidance_note = DEFAULT_GUIDANCE

        if not self.uncertain and not self.disposal_steps:
            # A confident answer without instructions is not usable.
            self.uncertain = True
            self.follow_up_question = (
                self.follow_up_question
                or "Could you capture a closer, well-lit photo of the item?"
            )
        return self


class AnalyzeResponse(BaseModel):
    success: bool = True
    analysis: WasteAnalysis


class ErrorDetail(BaseModel):
    code: str
    message: str
    retryable: bool = False


class ErrorResponse(BaseModel):
    success: bool = False
    error: ErrorDetail


class PublicConfig(BaseModel):
    app_name: str
    version: str
    supported_formats: list[str]
    max_upload_size_mb: int
    max_upload_size_bytes: int
    max_image_dimension: int
    default_region: str
    enabled_features: dict[str, bool]
    disclaimer: str
