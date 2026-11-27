"""Gemini multimodal waste analysis service.

All communication with Google's Gemini API happens here — never in the
frontend. The service sends one captured image plus a structured prompt,
parses the JSON response and validates it against :class:`WasteAnalysis`.

Failure modes are converted into :class:`AnalysisError`, which carries a safe,
user-facing message. Raw SDK exceptions and the API key are never leaked.
"""

from __future__ import annotations

import asyncio
import json
import logging
import re
from functools import lru_cache

from google import genai
from google.genai import errors as genai_errors
from google.genai import types
from pydantic import ValidationError

from ..config import Settings, settings
from ..schemas.waste import WasteAnalysis
from ..utils.errors import AnalysisError
from ..utils.image_validation import PreparedImage
from .prompts import SYSTEM_INSTRUCTION, build_user_prompt

logger = logging.getLogger(__name__)

MODEL_NOT_FOUND_MESSAGE = (
    "The configured Gemini model is not available. Check the GEMINI_MODEL value in the "
    "backend .env file and use a currently available model that supports image input."
)
MISSING_KEY_MESSAGE = (
    "The AI service is not configured yet. Add GEMINI_API_KEY to the backend .env file and "
    "restart the server."
)
SAFETY_MESSAGE = (
    "The AI could not return a usable analysis for this image. Please try again with a clearer photo."
)


class GeminiWasteAnalyzer:
    """Thin, validated wrapper around the Google Gen AI Python SDK."""

    def __init__(self, api_key: str, model: str, timeout_seconds: int = 60) -> None:
        if not api_key:
            raise AnalysisError(MISSING_KEY_MESSAGE, code="not_configured", status_code=503)
        self.model = model
        self.timeout_seconds = timeout_seconds
        self._client = genai.Client(
            api_key=api_key,
            http_options=types.HttpOptions(timeout=int(timeout_seconds * 1000)),
        )

    async def analyze(self, image: PreparedImage, region: str | None = None) -> WasteAnalysis:
        prompt = build_user_prompt(region)
        contents = [
            types.Part.from_bytes(data=image.data, mime_type=image.mime_type),
            prompt,
        ]
        config = types.GenerateContentConfig(
            system_instruction=SYSTEM_INSTRUCTION,
            response_mime_type="application/json",
            temperature=0.2,
        )

        try:
            response = await asyncio.wait_for(
                self._client.aio.models.generate_content(
                    model=self.model,
                    contents=contents,
                    config=config,
                ),
                timeout=self.timeout_seconds,
            )
        except asyncio.TimeoutError:
            logger.warning("Gemini request timed out after %ss", self.timeout_seconds)
            raise AnalysisError(
                "The AI service took too long to respond. Please try again.",
                code="ai_timeout",
                status_code=504,
                retryable=True,
            ) from None
        except genai_errors.APIError as exc:
            raise self._map_api_error(exc) from None
        except Exception as exc:  # network/socket/transport problems
            logger.warning("Gemini transport error: %s", type(exc).__name__)
            raise AnalysisError(
                "We could not reach the AI service. Check your connection and try again.",
                code="ai_unavailable",
                status_code=502,
                retryable=True,
            ) from None

        text = _response_text(response)
        if not text:
            logger.warning("Gemini returned an empty candidate response")
            raise AnalysisError(
                "The AI returned an empty response. Please try again.",
                code="empty_response",
                status_code=502,
                retryable=True,
            )

        payload = _extract_json(text)
        try:
            return WasteAnalysis.model_validate(payload)
        except ValidationError as exc:
            logger.warning("Gemini response failed validation: %s", exc.error_count())
            raise AnalysisError(
                "The AI response could not be validated. Please try again.",
                code="invalid_ai_response",
                status_code=502,
                retryable=True,
            ) from None

    @staticmethod
    def _map_api_error(exc: genai_errors.APIError) -> AnalysisError:
        status = getattr(exc, "code", None) or getattr(exc, "status_code", None)
        detail = (getattr(exc, "message", "") or "").lower()
        logger.warning("Gemini API error (status=%s)", status)

        if status == 429:
            return AnalysisError(
                "The AI service is receiving too many requests right now. Please wait a moment and try again.",
                code="quota_exceeded",
                status_code=429,
                retryable=True,
            )
        if status in (401, 403) or "api key" in detail:
            return AnalysisError(
                "The AI service rejected the backend credentials. Please check the server configuration.",
                code="ai_auth_error",
                status_code=502,
                retryable=False,
            )
        if status == 404 or "not found" in detail:
            return AnalysisError(MODEL_NOT_FOUND_MESSAGE, code="model_unavailable", status_code=502)
        if status == 400 and ("safety" in detail or "blocked" in detail):
            return AnalysisError(
                "The image could not be analysed because it was blocked by the AI safety filters. Try another photo.",
                code="blocked_image",
                status_code=422,
                retryable=False,
            )
        if isinstance(status, int) and status >= 500:
            return AnalysisError(
                "The AI service is temporarily unavailable. Please try again shortly.",
                code="ai_unavailable",
                status_code=503,
                retryable=True,
            )
        return AnalysisError(
            SAFETY_MESSAGE,
            code="analysis_failed",
            status_code=502,
            retryable=True,
        )


def _response_text(response: object) -> str:
    text = getattr(response, "text", None)
    if isinstance(text, str) and text.strip():
        return text.strip()

    candidates = getattr(response, "candidates", None) or []
    chunks: list[str] = []
    for candidate in candidates:
        content = getattr(candidate, "content", None)
        for part in getattr(content, "parts", None) or []:
            part_text = getattr(part, "text", None)
            if isinstance(part_text, str):
                chunks.append(part_text)
    return "".join(chunks).strip()


_FENCE_RE = re.compile(r"^```(?:json)?\s*|\s*```$", re.IGNORECASE)


def _extract_json(text: str) -> dict:
    """Parse the model response, tolerating stray code fences or prose."""

    cleaned = _FENCE_RE.sub("", text.strip()).strip()
    try:
        payload = json.loads(cleaned)
    except json.JSONDecodeError:
        start, end = cleaned.find("{"), cleaned.rfind("}")
        if start == -1 or end <= start:
            logger.warning("Gemini response was not JSON")
            raise AnalysisError(
                "The AI response could not be read. Please try again.",
                code="invalid_ai_response",
                status_code=502,
                retryable=True,
            ) from None
        try:
            payload = json.loads(cleaned[start : end + 1])
        except json.JSONDecodeError:
            logger.warning("Gemini response contained malformed JSON")
            raise AnalysisError(
                "The AI response could not be read. Please try again.",
                code="invalid_ai_response",
                status_code=502,
                retryable=True,
            ) from None

    if not isinstance(payload, dict):
        raise AnalysisError(
            "The AI response had an unexpected shape. Please try again.",
            code="invalid_ai_response",
            status_code=502,
            retryable=True,
        )

    # Some models wrap the object in {"analysis": {...}} — unwrap when obvious.
    if "analysis" in payload and isinstance(payload["analysis"], dict) and "item_name" not in payload:
        payload = payload["analysis"]
    return payload


@lru_cache
def get_analyzer() -> GeminiWasteAnalyzer:
    """FastAPI dependency: one analyzer (and one SDK client) per process."""

    current: Settings = settings
    return GeminiWasteAnalyzer(
        api_key=current.gemini_api_key,
        model=current.gemini_model,
        timeout_seconds=current.api_timeout_seconds,
    )


def get_analyzer_optional() -> GeminiWasteAnalyzer | None:
    """Dependency that degrades gracefully when the server is not configured.

    Returning ``None`` keeps the app bootable without a key and lets the route
    answer with a clear 503 instead of failing inside dependency resolution.
    """

    try:
        return get_analyzer()
    except AnalysisError:
        logger.warning("GEMINI_API_KEY is not configured; analysis is unavailable")
        return None
