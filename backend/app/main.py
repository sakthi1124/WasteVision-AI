"""WasteVision AI — FastAPI application entry point.

Run locally with:
    uvicorn app.main:app --reload
"""

from __future__ import annotations

import logging
import time
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from . import __version__
from .api.routes import router as waste_router
from .config import settings
from .core.logging import configure_logging

configure_logging()
logger = logging.getLogger("wastevision")


@asynccontextmanager
async def lifespan(application: FastAPI) -> AsyncIterator[None]:
    logger.info(
        "%s v%s starting | model=%s | api_key=%s | max_upload=%sMB | origins=%s",
        settings.app_name,
        __version__,
        settings.gemini_model,
        "configured" if settings.gemini_configured else "MISSING",
        settings.max_upload_size_mb,
        ",".join(settings.cors_origins) or "(none)",
    )
    yield
    logger.info("Shutting down")


app = FastAPI(
    title=settings.app_name,
    version=__version__,
    description=(
        "AI powered waste identification and disposal guidance. "
        "Images are analysed with Google Gemini and returned as validated structured data."
    ),
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


@app.middleware("http")
async def request_logging(request: Request, call_next):
    started = time.perf_counter()
    response = await call_next(request)
    duration_ms = (time.perf_counter() - started) * 1000
    logger.info(
        "%s %s -> %s (%.0f ms)",
        request.method,
        request.url.path,
        response.status_code,
        duration_ms,
    )
    return response


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """Friendly message for a missing / malformed multipart payload."""

    logger.info("Request validation failed on %s", request.url.path)
    return JSONResponse(
        status_code=422,
        content={
            "success": False,
            "error": {
                "code": "invalid_request",
                "message": "The request was incomplete. Please select an image and try again.",
                "retryable": False,
            },
        },
    )


@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    if isinstance(exc.detail, dict) and "error" in exc.detail:
        content = exc.detail
    else:
        content = {
            "success": False,
            "error": {
                "code": f"http_{exc.status_code}",
                "message": str(exc.detail),
                "retryable": exc.status_code >= 500,
            },
        }
    headers = getattr(exc, "headers", None) or {}
    return JSONResponse(status_code=exc.status_code, content=content, headers=headers)


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    """Never expose internal stack traces to API clients."""

    logger.exception("Unhandled error on %s", request.url.path)
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "error": {
                "code": "internal_error",
                "message": "An unexpected server error occurred. Please try again.",
                "retryable": True,
            },
        },
    )


app.include_router(waste_router)


@app.get("/", include_in_schema=False)
async def root() -> dict[str, str]:
    return {
        "app": settings.app_name,
        "version": __version__,
        "docs": "/docs",
        "health": "/api/health",
    }

