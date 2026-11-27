"""Shared test fixtures.

Gemini is never contacted during the automated test suite: the analyzer
dependency is replaced with a fake that returns canned, schema-valid data.
"""

from __future__ import annotations

import io
import sys
from pathlib import Path

import pytest
from PIL import Image

BACKEND_ROOT = Path(__file__).resolve().parents[1]
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from app.config import settings  # noqa: E402
from app.schemas.waste import WasteAnalysis  # noqa: E402


def make_image_bytes(size: tuple[int, int] = (640, 480), fmt: str = "JPEG",
                     color: tuple[int, int, int] = (110, 150, 95)) -> bytes:
    image = Image.new("RGB", size, color)
    buffer = io.BytesIO()
    image.save(buffer, format=fmt)
    return buffer.getvalue()


@pytest.fixture
def sample_image() -> bytes:
    return make_image_bytes()


@pytest.fixture
def sample_analysis() -> WasteAnalysis:
    return WasteAnalysis.model_validate(
        {
            "item_name": "Plastic water bottle",
            "description": "An empty transparent plastic bottle",
            "material": "Likely PET plastic",
            "material_certainty": "high",
            "waste_category": "plastic",
            "recyclability": "potentially_recyclable",
            "reusability": "reusable_if_clean_and_safe",
            "compostable": False,
            "hazardous": False,
            "confidence": 0.91,
            "uncertain": False,
            "disposal_steps": [
                "Empty the bottle",
                "Remove the cap if local rules require separation",
                "Rinse if necessary",
                "Place it in the appropriate recycling collection",
            ],
            "preparation": "Remove remaining liquid",
            "environmental_impact": "Plastic bottles can persist in the environment when improperly discarded.",
            "warnings": [],
            "local_guidance_note": "Check your local waste collection rules.",
            "multiple_items": [],
            "follow_up_question": None,
        }
    )


class FakeAnalyzer:
    """Stand-in for :class:`GeminiWasteAnalyzer` with no network access."""

    def __init__(self, analysis: WasteAnalysis | None = None, error: Exception | None = None) -> None:
        self.analysis = analysis
        self.error = error
        self.calls: list[dict] = []

    async def analyze(self, image, region=None):
        self.calls.append({"image_bytes": len(image.data), "region": region})
        if self.error is not None:
            raise self.error
        assert self.analysis is not None, "FakeAnalyzer needs an analysis or an error"
        return self.analysis


@pytest.fixture
def settings_snapshot():
    """Restore mutable settings after a test that tweaks limits."""

    original = settings.model_copy(deep=True)
    yield settings
    for field_name, value in original.model_dump().items():
        setattr(settings, field_name, value)
