from __future__ import annotations

import io

from fastapi import Depends, FastAPI, File, Header, HTTPException, UploadFile
from PIL import Image

from app.agents.vision import run_vision_detective
from app.config import settings
from app.schemas import HealthResponse, VisionDetectiveOutput

app = FastAPI(
    title="TRACEIQ AI Service",
    description="Multi-agent lost & found intelligence — real inference only.",
    version="0.1.0",
)


def require_api_key(x_api_key: str | None = Header(default=None)) -> None:
    if x_api_key != settings.ai_service_api_key:
        raise HTTPException(status_code=401, detail="Invalid AI service API key")


@app.get("/health", response_model=HealthResponse)
async def health() -> HealthResponse:
    return HealthResponse(
        status="ok",
        demo_mode=settings.demo_mode,
        openai_configured=bool(settings.openai_api_key),
        clip_ready=False,  # flips true once open-clip is loaded in Phase 3
    )


@app.get("/env/status")
async def env_status(x_api_key: str | None = Header(default=None)) -> dict[str, str]:
    """Safe configuration report — never returns secret values."""
    require_api_key(x_api_key)
    return settings.status_report()


@app.post(
    "/agents/vision/analyse",
    response_model=VisionDetectiveOutput,
    dependencies=[Depends(require_api_key)],
)
async def vision_analyse(file: UploadFile = File(...)) -> VisionDetectiveOutput:
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    raw = await file.read()
    if len(raw) > 8 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Image exceeds 8MB limit")

    try:
        image = Image.open(io.BytesIO(raw))
        image.load()
    except Exception as exc:  # noqa: BLE001 — return clean API error
        raise HTTPException(status_code=400, detail=f"Invalid image: {exc}") from exc

    return await run_vision_detective(image)


@app.get("/")
async def root() -> dict[str, str]:
    return {
        "service": "traceiq-ai",
        "docs": "/docs",
        "policy": "Never fabricate match confidence or agent success.",
    }
