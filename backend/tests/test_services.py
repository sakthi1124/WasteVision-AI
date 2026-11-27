"""Service layer tests that never hit the network."""

from __future__ import annotations

import pytest
from starlette.requests import Request

from app.core.rate_limit import SlidingWindowRateLimiter
from app.services.gemini_service import GeminiWasteAnalyzer
from app.utils.errors import AnalysisError, RateLimitError


def test_analyzer_requires_api_key():
    with pytest.raises(AnalysisError) as excinfo:
        GeminiWasteAnalyzer(api_key="", model="gemini-2.5-flash")
    assert excinfo.value.code == "not_configured"
    assert excinfo.value.status_code == 503


def test_analyzer_uses_configured_model():
    analyzer = GeminiWasteAnalyzer(api_key="test-key", model="gemini-custom-model", timeout_seconds=5)
    assert analyzer.model == "gemini-custom-model"


def _request(host: str = "203.0.113.7") -> Request:
    return Request({"type": "http", "method": "POST", "path": "/api/analyze",
                    "headers": [], "client": (host, 1234)})


@pytest.mark.anyio
async def test_rate_limiter_blocks_after_limit():
    limiter = SlidingWindowRateLimiter(max_requests=2, window_seconds=60)
    request = _request()

    await limiter(request)
    await limiter(request)
    with pytest.raises(RateLimitError):
        await limiter(request)


@pytest.mark.anyio
async def test_rate_limiter_is_per_client():
    limiter = SlidingWindowRateLimiter(max_requests=1, window_seconds=60)
    await limiter(_request("198.51.100.1"))
    await limiter(_request("198.51.100.2"))
