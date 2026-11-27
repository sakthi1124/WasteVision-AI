"""Endpoint tests: validation, error handling and the happy path."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from app.api import routes as routes_module
from app.main import app
from app.services.gemini_service import get_analyzer_optional
from app.utils.errors import AnalysisError

from .conftest import FakeAnalyzer, make_image_bytes

client = TestClient(app, raise_server_exceptions=False)


def _post(image_bytes: bytes, content_type: str = "image/jpeg", filename: str = "scan.jpg",
          data: dict | None = None):
    files = {"image": (filename, image_bytes, content_type)}
    return client.post("/api/analyze", files=files, data=data or {})


@pytest.fixture(autouse=True)
def _reset_overrides():
    app.dependency_overrides.clear()
    yield
    app.dependency_overrides.clear()


def test_health_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_config_endpoint_never_leaks_secrets():
    response = client.get("/api/config")
    assert response.status_code == 200
    body = response.json()
    assert body["app_name"]
    assert "image/jpeg" in body["supported_formats"]
    assert body["max_upload_size_mb"] >= 1
    raw = response.text.lower()
    assert "api_key" not in raw
    assert "gemini_api_key" not in raw


def test_analyse_success(sample_image, sample_analysis):
    app.dependency_overrides[get_analyzer_optional] = lambda: FakeAnalyzer(analysis=sample_analysis)

    response = _post(sample_image, data={"region": "Chennai, Tamil Nadu, India"})
    assert response.status_code == 200
    body = response.json()
    assert body["success"] is True
    analysis = body["analysis"]
    assert analysis["item_name"] == "Plastic water bottle"
    assert analysis["waste_category"] == "plastic"
    assert analysis["recyclability"] == "potentially_recyclable"
    assert len(analysis["disposal_steps"]) == 4
    assert analysis["uncertain"] is False


def test_analyse_png_is_accepted(sample_analysis):
    app.dependency_overrides[get_analyzer_optional] = lambda: FakeAnalyzer(analysis=sample_analysis)
    response = _post(make_image_bytes(fmt="PNG"), content_type="image/png", filename="scan.png")
    assert response.status_code == 200
    assert response.json()["success"] is True


def test_missing_image_returns_controlled_error():
    response = client.post("/api/analyze")
    assert response.status_code == 422
    body = response.json()
    assert body["success"] is False
    assert body["error"]["code"] == "invalid_request"


def test_corrupt_image_is_rejected(sample_analysis):
    app.dependency_overrides[get_analyzer_optional] = lambda: FakeAnalyzer(analysis=sample_analysis)
    response = _post(b"\x89PNG\r\n\x1a\nnot-really-a-png", content_type="image/png")
    assert response.status_code == 400
    body = response.json()
    assert body["success"] is False
    assert body["error"]["code"] == "invalid_image"


def test_unsupported_content_type_is_rejected(sample_analysis):
    app.dependency_overrides[get_analyzer_optional] = lambda: FakeAnalyzer(analysis=sample_analysis)
    response = _post(b"hello", content_type="text/plain", filename="notes.txt")
    assert response.status_code == 415
    assert response.json()["error"]["code"] == "unsupported_type"


def test_oversized_upload_is_rejected(settings_snapshot, sample_analysis, monkeypatch):
    monkeypatch.setattr(routes_module.settings, "max_upload_size_mb", 1, raising=True)
    app.dependency_overrides[get_analyzer_optional] = lambda: FakeAnalyzer(analysis=sample_analysis)

    response = _post(b"x" * (settings_snapshot.max_upload_bytes + 1024))
    assert response.status_code == 413
    body = response.json()
    assert body["error"]["code"] == "file_too_large"
    assert "too large" in body["error"]["message"].lower()


def test_tiny_image_is_rejected(sample_analysis):
    app.dependency_overrides[get_analyzer_optional] = lambda: FakeAnalyzer(analysis=sample_analysis)
    response = _post(make_image_bytes(size=(8, 8)))
    assert response.status_code == 400
    assert response.json()["error"]["code"] == "image_too_small"


def test_missing_api_key_returns_503(sample_image):
    # No dependency override: the real resolver runs with an empty key in tests.
    response = _post(sample_image)
    assert response.status_code == 503
    body = response.json()
    assert body["success"] is False
    assert body["error"]["code"] == "not_configured"


def test_corrupt_image_reported_before_configuration_check():
    # No analyzer override: image validation must still run first.
    response = _post(b"\x89PNG\r\n\x1a\nnope", content_type="image/png")
    assert response.status_code == 400
    assert response.json()["error"]["code"] == "invalid_image"


def test_ai_quota_error_is_surfaced(sample_image):
    error = AnalysisError("Quota exceeded", code="quota_exceeded", status_code=429, retryable=True)
    app.dependency_overrides[get_analyzer_optional] = lambda: FakeAnalyzer(error=error)

    response = _post(sample_image)
    assert response.status_code == 429
    body = response.json()
    assert body["success"] is False
    assert body["error"]["code"] == "quota_exceeded"
    assert body["error"]["retryable"] is True


def test_ai_invalid_response_is_surfaced(sample_image):
    error = AnalysisError(
        "The AI response could not be validated.", code="invalid_ai_response", status_code=502
    )
    app.dependency_overrides[get_analyzer_optional] = lambda: FakeAnalyzer(error=error)

    response = _post(sample_image)
    assert response.status_code == 502
    assert response.json()["error"]["code"] == "invalid_ai_response"


def test_region_is_forwarded_to_analyzer(sample_image, sample_analysis):
    fake = FakeAnalyzer(analysis=sample_analysis)
    app.dependency_overrides[get_analyzer_optional] = lambda: fake

    _post(sample_image, data={"region": "Bengaluru, Karnataka, India"})
    assert fake.calls[0]["region"] == "Bengaluru, Karnataka, India"
    assert fake.calls[0]["image_bytes"] > 0
