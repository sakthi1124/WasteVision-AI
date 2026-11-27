"""Domain level errors that are safe to surface to API clients."""

from __future__ import annotations


class AppError(Exception):
    """Base class for errors that map onto a controlled HTTP response."""

    code = "internal_error"
    status_code = 500
    retryable = False

    def __init__(
        self,
        message: str,
        *,
        code: str | None = None,
        status_code: int | None = None,
        retryable: bool | None = None,
    ) -> None:
        super().__init__(message)
        self.message = message
        if code is not None:
            self.code = code
        if status_code is not None:
            self.status_code = status_code
        if retryable is not None:
            self.retryable = retryable

    def to_payload(self) -> dict:
        return {
            "success": False,
            "error": {
                "code": self.code,
                "message": self.message,
                "retryable": self.retryable,
            },
        }


class ImageValidationError(AppError):
    code = "invalid_image"
    status_code = 400
    retryable = False


class AnalysisError(AppError):
    code = "analysis_failed"
    status_code = 502
    retryable = True


class RateLimitError(AppError):
    code = "rate_limited"
    status_code = 429
    retryable = True
