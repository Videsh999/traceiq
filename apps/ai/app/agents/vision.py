"""Vision Detective — real inference only; never invent confidence."""

from __future__ import annotations

from typing import Any

from PIL import Image

from app.config import settings
from app.schemas import VisionDetectiveOutput


def assess_image_quality(image: Image.Image) -> tuple[str, list[str]]:
    warnings: list[str] = []
    width, height = image.size
    if width < 224 or height < 224:
        warnings.append("Image resolution is low for reliable visual matching.")
    if image.mode not in {"RGB", "RGBA", "L"}:
        warnings.append("Unusual colour mode; converted for analysis.")

    # Simple sharpness proxy via variance of Laplacian-like kernel would go here.
    # Until OpenCLIP is installed, we only report structural quality — not fake matches.
    quality = "acceptable" if not warnings else "degraded"
    if width < 128 or height < 128:
        quality = "insufficient"
        warnings.append("Image too small for embedding generation.")
    return quality, warnings


async def run_vision_detective(
    image: Image.Image,
    *,
    allow_embeddings: bool = True,
) -> VisionDetectiveOutput:
    """
    Analyse a photograph.

    Phase 1 foundation: quality assessment + honest embedding status.
    Phase 3: OpenAI multimodal attributes + CLIP embeddings.
    """
    quality, warnings = assess_image_quality(image.convert("RGB"))

    embedding_status = "pending"
    model_name: str | None = None
    evidence: dict[str, Any] = {
        "width": image.width,
        "height": image.height,
        "mode": image.mode,
    }

    if quality == "insufficient":
        embedding_status = "skipped_insufficient_quality"
    elif not allow_embeddings:
        embedding_status = "disabled"
    elif settings.openai_api_key or not settings.demo_mode:
        # Real CLIP / OpenAI path lands in Phase 3. Do not fabricate vectors.
        embedding_status = "awaiting_model_runtime"
        model_name = settings.clip_model
        warnings.append(
            "Embedding model runtime not loaded in this environment yet. "
            "Install open-clip-torch / configure OPENAI_API_KEY for Phase 3."
        )
    else:
        embedding_status = "unavailable_demo_without_models"
        warnings.append(
            "DEMO_MODE is on and no embedding backend is configured. "
            "Refusing to invent visual similarity scores."
        )

    return VisionDetectiveOutput(
        category=None,
        primary_color=None,
        material=None,
        visible_features=[],
        image_quality=quality,
        embedding_status=embedding_status,
        warnings=warnings,
        model_name=model_name,
        evidence=evidence,
    )
