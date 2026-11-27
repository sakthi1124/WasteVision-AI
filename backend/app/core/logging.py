"""Logging configuration that never leaks secrets."""

from __future__ import annotations

import logging
import sys

from ..config import settings


class SecretRedactionFilter(logging.Filter):
    """Replace the configured API key with `***` in any log record."""

    def __init__(self, secret: str) -> None:
        super().__init__()
        self._secret = secret

    def filter(self, record: logging.LogRecord) -> bool:
        if self._secret:
            try:
                message = record.getMessage()
            except Exception:  # pragma: no cover - defensive
                return True
            if self._secret in message:
                record.msg = message.replace(self._secret, "***")
                record.args = ()
        return True


def configure_logging() -> None:
    handler = logging.StreamHandler(sys.stdout)
    handler.setFormatter(
        logging.Formatter("%(asctime)s | %(levelname)-7s | %(name)s | %(message)s")
    )
    handler.addFilter(SecretRedactionFilter(settings.gemini_api_key))

    root = logging.getLogger()
    root.handlers.clear()
    root.addHandler(handler)
    root.setLevel(settings.log_level.upper())

    # Keep third-party HTTP chatter out of the application logs.
    logging.getLogger("httpx").setLevel(logging.WARNING)
    logging.getLogger("google_genai").setLevel(logging.WARNING)
