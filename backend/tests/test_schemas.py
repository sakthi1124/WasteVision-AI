"""Schema validation tests for the AI response."""

from __future__ import annotations

import pytest
from pydantic import ValidationError

from app.schemas.waste import (
    HazardStatus,
    MaterialCertainty,
    Recyclability,
    Reusability,
    WasteAnalysis,
    WasteCategory,
)
from app.services.gemini_service import _extract_json
from app.utils.errors import AnalysisError


def test_enum_values_are_normalised():
    analysis = WasteAnalysis.model_validate(
        {
            "item_name": "Old phone",
            "waste_category": "E-Waste",
            "recyclability": "Special Handling",
            "reusability": "conditionally reusable",
            "material_certainty": "Very High",
            "hazard_status": "medium",
            "confidence": "87%",
            "disposal_steps": "Take it to an authorised e-waste collection point",
            "warnings": None,
        }
    )
    assert analysis.waste_category is WasteCategory.e_waste
    assert analysis.recyclability is Recyclability.special_handling
    assert analysis.reusability is Reusability.reusable_if_clean_and_safe
    assert analysis.material_certainty is MaterialCertainty.high
    assert analysis.hazard_status is HazardStatus.caution
    assert analysis.confidence == pytest.approx(0.87)
    assert analysis.disposal_steps == ["Take it to an authorised e-waste collection point"]
    assert analysis.warnings == []


def test_hazardous_flag_upgrades_hazard_status():
    analysis = WasteAnalysis.model_validate(
        {"item_name": "Lithium battery", "hazardous": True, "disposal_steps": ["Take to a battery drop-off"]}
    )
    assert analysis.hazard_status is HazardStatus.hazardous
    assert analysis.hazardous is True


def test_missing_item_name_is_rejected():
    with pytest.raises(ValidationError):
        WasteAnalysis.model_validate({"waste_category": "plastic"})


def test_confident_answer_without_steps_becomes_uncertain():
    analysis = WasteAnalysis.model_validate(
        {"item_name": "Unclear object", "uncertain": False, "disposal_steps": []}
    )
    assert analysis.uncertain is True
    assert analysis.follow_up_question


def test_unknown_enums_fall_back_to_unknown():
    analysis = WasteAnalysis.model_validate(
        {"item_name": "Mystery", "waste_category": "spaceship parts", "recyclability": "perhaps"}
    )
    assert analysis.waste_category is WasteCategory.unknown
    assert analysis.recyclability is Recyclability.unknown


def test_extract_json_handles_code_fences():
    payload = _extract_json('```json\n{"item_name": "Can", "waste_category": "metal"}\n```')
    assert payload["item_name"] == "Can"


def test_extract_json_unwraps_analysis_key():
    payload = _extract_json('{"analysis": {"item_name": "Jar"}}')
    assert payload["item_name"] == "Jar"


def test_extract_json_rejects_garbage():
    with pytest.raises(AnalysisError) as excinfo:
        _extract_json("I am not able to answer that.")
    assert excinfo.value.code == "invalid_ai_response"
