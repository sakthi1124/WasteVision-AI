"""HTTP endpoints for WasteVision AI."""

from __future__ import annotations

import logging

from fastapi import APIRouter, Depends, File, Form, UploadFile
from fastapi.responses import JSONResponse

from ..config import settings
from ..core.rate_limit import rate_limit_analyze
from ..schemas.waste import AnalyzeResponse, PublicConfig
from ..services.gemini_service import (
    MISSING_KEY_MESSAGE,
    GeminiWasteAnalyzer,
    get_analyzer_optional,
)
from ..utils.errors import AnalysisError, AppError, ImageValidationError
from ..utils.image_validation import ALLOWED_CONTENT_TYPES, prepare_image

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api", tags=["waste"])


@router.get("/health", summary="Service health check")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/config", response_model=PublicConfig, summary="Public frontend configuration")
async def config() -> PublicConfig:
    """Only safe, public information — never secrets."""

    return PublicConfig(
        app_name=settings.app_name,
        version=settings.app_version,
        supported_formats=sorted(ALLOWED_CONTENT_TYPES),
        max_upload_size_mb=settings.max_upload_size_mb,
        max_upload_size_bytes=settings.max_upload_bytes,
        max_image_dimension=settings.max_image_dimension,
        default_region=settings.default_region,
        enabled_features={
            "camera_scan": True,
            "image_upload": True,
            "scan_history": True,
            "statistics_dashboard": True,
            "region_selection": True,
        },
        disclaimer=(
            "AI waste identification is a best-effort estimate, not an official ruling. "
            "Always follow your local municipality's disposal guidelines."
        ),
    )


@router.post(
    "/analyze",
    response_model=AnalyzeResponse,
    responses={400: {"description": "Invalid image"}, 413: {"description": "Image too large"}},
    dependencies=[Depends(rate_limit_analyze)],
    summary="Analyse a waste image with Gemini",
)
async def analyze(
    image: UploadFile = File(..., description="JPG, PNG or WEBP image of the waste item"),
    region: str | None = Form(default=None, description="Optional user selected region"),
    analyzer: GeminiWasteAnalyzer | None = Depends(get_analyzer_optional),
):
    try:
        # Read with a hard cap so an oversized upload is never buffered fully.
        raw = await image.read(settings.max_upload_bytes + 1)
        prepared = prepare_image(
            raw,
            image.content_type,
            max_bytes=settings.max_upload_bytes,
            max_dimension=settings.max_image_dimension,
        )
        region_value = (region or "").strip()[:120] or None

        if analyzer is None:
            # Validated first, so an unusable upload is reported as such even when
            # the server has no API key configured.
            return JSONResponse(
                status_code=503,
                content=AnalysisError(
                    MISSING_KEY_MESSAGE, code="not_configured", status_code=503
                ).to_payload(),
            )

        analysis = await analyzer.analyze(prepared, region=region_value)

        logger.info(
            "Analysed image (%sx%s, %s bytes) -> category=%s confident=%s",
            prepared.width,
            prepared.height,
            len(prepared.data),
            analysis.waste_category.value,
            not analysis.uncertain,
        )
        return AnalyzeResponse(success=True, analysis=analysis)
    except (ImageValidationError, AnalysisError) as exc:
        logger.info("Analysis rejected: code=%s", exc.code)
        return JSONResponse(status_code=exc.status_code, content=exc.to_payload())
    except AppError as exc:  # pragma: no cover - defensive
        return JSONResponse(status_code=exc.status_code, content=exc.to_payload())
    except Exception:
        logger.exception("Unexpected error while analysing an image")
        return JSONResponse(
            status_code=500,
            content={
                "success": False,
                "error": {
                    "code": "internal_error",
                    "message": "Something went wrong while analysing this image. Please try again.",
                    "retryable": True,
                },
            },
        )
    finally:
        await image.close()
