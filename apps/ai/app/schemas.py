from enum import Enum
from typing import Any

from pydantic import BaseModel, Field


class AgentName(str, Enum):
    vision_detective = "vision_detective"
    semantic_detective = "semantic_detective"
    location_intelligence = "location_intelligence"
    matchmaking = "matchmaking"
    ownership_verification = "ownership_verification"
    recovery_coordinator = "recovery_coordinator"
    orchestrator = "orchestrator"


class VisionDetectiveOutput(BaseModel):
    category: str | None = None
    primary_color: str | None = None
    material: str | None = None
    visible_features: list[str] = Field(default_factory=list)
    image_quality: str
    embedding_status: str
    warnings: list[str] = Field(default_factory=list)
    model_name: str | None = None
    evidence: dict[str, Any] = Field(default_factory=dict)


class HealthResponse(BaseModel):
    status: str
    service: str = "traceiq-ai"
    demo_mode: bool
    openai_configured: bool
    clip_ready: bool
