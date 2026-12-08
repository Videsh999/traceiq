"""
TRACEIQ AI service settings.

Loads apps/ai/.env (and process env). Never logs secret values.
Demo mode allows boot without OpenAI; live mode refuses incomplete required config.
"""

from __future__ import annotations

import sys
from typing import Literal
from urllib.parse import urlparse

from pydantic import Field, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


def _is_http_url(value: str | None) -> bool:
    if not value:
        return False
    try:
        parsed = urlparse(value)
        return parsed.scheme in {"http", "https"} and bool(parsed.netloc)
    except Exception:  # noqa: BLE001
        return False


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    # Application
    ai_environment: Literal["development", "staging", "production"] = "development"
    api_host: str = "127.0.0.1"
    api_port: int = 8000
    ai_service_api_key: str = "dev-local-key"
    demo_mode: bool = True

    # OpenAI
    openai_api_key: str | None = None
    openai_model: str = "gpt-4o-mini"
    openai_timeout_seconds: int = Field(default=60, ge=1, le=600)
    openai_max_retries: int = Field(default=2, ge=0, le=10)

    # Embeddings / CLIP (Phase 3)
    clip_model: str = "openai/clip-vit-base-patch32"
    embedding_model: str = "sentence-transformers/all-MiniLM-L6-v2"
    vector_dimensions: int = Field(default=384, ge=8, le=4096)

    # Supabase (server-only)
    supabase_url: str | None = None
    supabase_service_role_key: str | None = None

    # LangSmith (Phase 4 optional)
    langsmith_tracing: bool = False
    langsmith_api_key: str | None = None
    langsmith_project: str = "traceiq"

    # Redis (optional)
    redis_url: str | None = "redis://127.0.0.1:6379/0"

    @field_validator("supabase_url")
    @classmethod
    def validate_supabase_url(cls, value: str | None) -> str | None:
        if value is None or value.strip() == "":
            return None
        if not _is_http_url(value):
            raise ValueError("SUPABASE_URL must be an absolute http(s) URL")
        if "YOUR_PROJECT" in value:
            raise ValueError("SUPABASE_URL still contains a YOUR_PROJECT placeholder")
        return value.strip()

    @field_validator("redis_url")
    @classmethod
    def validate_redis_url(cls, value: str | None) -> str | None:
        if value is None or value.strip() == "":
            return None
        parsed = urlparse(value)
        if parsed.scheme not in {"redis", "rediss"}:
            raise ValueError("REDIS_URL must use redis:// or rediss://")
        return value.strip()

    @model_validator(mode="after")
    def enforce_live_requirements(self) -> Settings:
        """Live mode (DEMO_MODE=false) refuses incomplete critical config."""
        if self.demo_mode:
            return self

        errors: list[str] = []
        if not self.openai_api_key:
            # Live AI inference expected once Phase 3+ — refuse silent fake success.
            errors.append("OPENAI_API_KEY is required when DEMO_MODE=false")
        if self.supabase_url and not self.supabase_service_role_key:
            errors.append(
                "SUPABASE_SERVICE_ROLE_KEY is required when SUPABASE_URL is set in live mode"
            )
        if self.langsmith_tracing and not self.langsmith_api_key:
            errors.append("LANGSMITH_API_KEY is required when LANGSMITH_TRACING=true")

        if errors:
            joined = "\n  - ".join(errors)
            raise ValueError(
                "TRACEIQ AI environment validation failed (no secret values shown):\n"
                f"  - {joined}\n"
                "See docs/ENVIRONMENT_SETUP.md"
            )
        return self

    def status_report(self) -> dict[str, str]:
        """Safe status map — never includes secret material."""
        return {
            "AI_ENVIRONMENT": self.ai_environment,
            "DEMO_MODE": "true" if self.demo_mode else "false",
            "SUPABASE_URL": "CONFIGURED" if self.supabase_url else "MISSING",
            "SUPABASE_SERVICE_ROLE_KEY": (
                "CONFIGURED" if self.supabase_service_role_key else "MISSING"
            ),
            "OPENAI_API_KEY": "CONFIGURED" if self.openai_api_key else "MISSING",
            "GOOGLE_MAPS_API_KEY": "N/A (web-only)",
            "RESEND_API_KEY": "N/A (web-only)",
            "REDIS_URL": "CONFIGURED" if self.redis_url else "MISSING",
            "LANGSMITH_TRACING": "true" if self.langsmith_tracing else "false",
            "LANGSMITH_API_KEY": "CONFIGURED" if self.langsmith_api_key else "MISSING",
        }


def load_settings() -> Settings:
    try:
        return Settings()
    except Exception as exc:  # noqa: BLE001 — surface clean boot errors
        print(f"[traceiq-ai:env] {exc}", file=sys.stderr)
        raise


settings = load_settings()
