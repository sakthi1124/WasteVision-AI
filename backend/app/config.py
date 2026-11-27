"""Application configuration loaded from environment variables / .env file."""

from __future__ import annotations

from functools import lru_cache

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Runtime settings for the WasteVision AI backend.

    Every value can be overridden with an environment variable of the same
    name (case insensitive), or through the `.env` file in the backend folder.
    """

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    app_name: str = "WasteVision AI"
    app_version: str = "1.0.0"
    environment: str = "development"

    gemini_api_key: str = ""
    gemini_model: str = "gemini-3.5-flash-lite"

    max_upload_size_mb: int = Field(default=10, ge=1, le=50)
    max_image_dimension: int = Field(default=1600, ge=256, le=4096)
    allowed_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    api_timeout_seconds: int = Field(default=60, ge=5, le=300)

    rate_limit_requests: int = Field(default=20, ge=1, le=1000)
    rate_limit_window_seconds: int = Field(default=60, ge=1, le=3600)

    default_region: str = "India"
    log_level: str = "INFO"

    @field_validator("gemini_api_key", mode="before")
    @classmethod
    def _strip_key(cls, value: object) -> str:
        return str(value or "").strip()

    @field_validator("gemini_model", mode="before")
    @classmethod
    def _strip_model(cls, value: object) -> str:
        model = str(value or "").strip()
        return model or "gemini-2.5-flash"

    @property
    def max_upload_bytes(self) -> int:
        return self.max_upload_size_mb * 1024 * 1024

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.allowed_origins.split(",") if origin.strip()]

    @property
    def gemini_configured(self) -> bool:
        return bool(self.gemini_api_key)


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
