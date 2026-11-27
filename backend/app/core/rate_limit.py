"""Simple in-memory sliding-window rate limiting.

Deliberately dependency free: suitable for a single-process deployment or
local development. For multi-instance production deployments swap the store
for Redis while keeping the same callable interface.
"""

from __future__ import annotations

import time
from collections import defaultdict, deque

from fastapi import Request

from ..config import settings
from ..utils.errors import RateLimitError


class SlidingWindowRateLimiter:
    def __init__(self, max_requests: int, window_seconds: int) -> None:
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._hits: dict[str, deque[float]] = defaultdict(deque)
        self._last_prune = time.monotonic()

    @staticmethod
    def _client_key(request: Request) -> str:
        forwarded = request.headers.get("x-forwarded-for", "")
        if forwarded:
            return forwarded.split(",")[0].strip()
        return request.client.host if request.client else "unknown"

    def _prune(self, now: float) -> None:
        if now - self._last_prune < self.window_seconds:
            return
        self._last_prune = now
        for key in list(self._hits.keys()):
            hits = self._hits[key]
            while hits and now - hits[0] > self.window_seconds:
                hits.popleft()
            if not hits:
                del self._hits[key]

    async def __call__(self, request: Request) -> None:
        now = time.monotonic()
        self._prune(now)

        key = self._client_key(request)
        hits = self._hits[key]
        while hits and now - hits[0] > self.window_seconds:
            hits.popleft()

        if len(hits) >= self.max_requests:
            retry_after = max(1, int(self.window_seconds - (now - hits[0])) + 1)
            raise RateLimitError(
                f"Too many scans in a short period. Please wait {retry_after} seconds and try again.",
                retryable=True,
            )

        hits.append(now)


rate_limit_analyze = SlidingWindowRateLimiter(
    max_requests=settings.rate_limit_requests,
    window_seconds=settings.rate_limit_window_seconds,
)
