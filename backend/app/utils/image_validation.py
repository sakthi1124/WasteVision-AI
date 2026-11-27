"""Server-side image validation.

The frontend may validate files, but the backend never trusts that. Every
uploaded byte stream is checked for:

* a non-empty body and an allowed declared content type,
* an allowed *actual* image format (detected by Pillow, not the filename),
* a bounded file size,
* a bounded pixel count and minimum dimensions.

Valid images are re-encoded (EXIF stripped) and downscaled before being sent
to Gemini. Temporary data stays in memory only — nothing is written to disk.
"""

from __future__ import annotations

import io
from dataclasses import dataclass

from PIL import Image, ImageOps, UnidentifiedImageError

from .errors import ImageValidationError

ALLOWED_FORMATS: dict[str, str] = {
    "JPEG": "image/jpeg",
    "PNG": "image/png",
    "WEBP": "image/webp",
}

ALLOWED_CONTENT_TYPES: set[str] = {"image/jpeg", "image/jpg", "image/png", "image/webp"}

MIN_DIMENSION = 32
MAX_PIXELS = 40_000_000  # guards against decompression bombs
JPEG_QUALITY = 88


@dataclass(slots=True)
class PreparedImage:
    data: bytes
    mime_type: str
    width: int
    height: int
    original_width: int
    original_height: int
    original_bytes: int
    source_format: str


def _load_image(raw: bytes) -> Image.Image:
    try:
        probe = Image.open(io.BytesIO(raw))
        probe.verify()
    except (UnidentifiedImageError, OSError, ValueError):
        raise ImageValidationError(
            "This file does not look like a valid image. Please choose a JPG, PNG or WEBP photo."
        ) from None

    try:
        image = Image.open(io.BytesIO(raw))
        image.load()
    except (UnidentifiedImageError, OSError, ValueError):
        raise ImageValidationError(
            "The image appears to be damaged and cannot be read. Please try another photo."
        ) from None

    return image


def prepare_image(
    raw: bytes,
    declared_content_type: str | None,
    *,
    max_bytes: int,
    max_dimension: int = 1600,
) -> PreparedImage:
    """Validate *raw* image bytes and return a normalised JPEG payload."""

    if not raw:
        raise ImageValidationError("No image data was received. Please capture or upload a photo.")

    if len(raw) > max_bytes:
        raise ImageValidationError(
            f"The image is too large. Please use a file smaller than {max_bytes // (1024 * 1024)} MB.",
            code="file_too_large",
            status_code=413,
        )

    if declared_content_type:
        base_type = declared_content_type.split(";")[0].strip().lower()
        if base_type and base_type not in ALLOWED_CONTENT_TYPES:
            raise ImageValidationError(
                "Unsupported file type. Please upload a JPG, PNG or WEBP image.",
                code="unsupported_type",
                status_code=415,
            )

    image = _load_image(raw)
    source_format = (image.format or "").upper()
    if source_format not in ALLOWED_FORMATS:
        raise ImageValidationError(
            "Unsupported image format. Please upload a JPG, PNG or WEBP image.",
            code="unsupported_type",
            status_code=415,
        )

    original_width, original_height = image.size
    if original_width < MIN_DIMENSION or original_height < MIN_DIMENSION:
        raise ImageValidationError(
            "The image is too small to analyse. Please use a larger photo.",
            code="image_too_small",
        )

    if original_width * original_height > MAX_PIXELS:
        raise ImageValidationError(
            "The image resolution is too high. Please use a smaller photo.",
            code="image_too_large",
            status_code=413,
        )

    # Normalise EXIF rotation, flatten transparency onto white, convert to RGB.
    image = ImageOps.exif_transpose(image)
    if image.mode in {"RGBA", "LA"} or (image.mode == "P" and "transparency" in image.info):
        background = Image.new("RGB", image.size, (255, 255, 255))
        alpha = image.convert("RGBA")
        background.paste(alpha, mask=alpha.split()[-1])
        image = background
    else:
        image = image.convert("RGB")

    image.thumbnail((max_dimension, max_dimension), Image.LANCZOS)

    buffer = io.BytesIO()
    image.save(buffer, format="JPEG", quality=JPEG_QUALITY, optimize=True)
    payload = buffer.getvalue()

    return PreparedImage(
        data=payload,
        mime_type="image/jpeg",
        width=image.width,
        height=image.height,
        original_width=original_width,
        original_height=original_height,
        original_bytes=len(raw),
        source_format=source_format,
    )
