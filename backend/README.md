# WasteVision AI — Backend

FastAPI service that validates uploaded images and analyses them with the Google Gen AI SDK.

## Setup (Windows 11)

```bat
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```

Set `GEMINI_API_KEY` and `GEMINI_MODEL` in `.env`, then:

```bat
uvicorn app.main:app --reload --port 8000
```

Swagger UI: <http://127.0.0.1:8001/docs>

## Endpoints

- `GET /api/health` → `{"status": "ok"}`
- `GET /api/config` → public, non-secret configuration used by the frontend
- `POST /api/analyze` → `multipart/form-data` with `image` (required) and `region` (optional)

## How analysis works

1. `app/api/routes.py` reads the upload with a hard size cap.
2. `app/utils/image_validation.py` verifies the real image format with Pillow, enforces size and
   dimension limits, strips EXIF and re-encodes a downscaled JPEG **in memory**.
3. `app/services/gemini_service.py` sends one image part plus the prompt to
   `client.aio.models.generate_content(..., response_mime_type="application/json")` using the model
   from `GEMINI_MODEL`.
4. The JSON response is parsed (code fences tolerated) and validated into `WasteAnalysis`
   (`app/schemas/waste.py`), which constrains every enum and normalises common variations
   (`"E-Waste"` → `e_waste`, `"87%"` → `0.87`, …).
5. SDK/API failures map to safe, retryable error codes; raw exceptions and the API key are never
   returned to the client or printed to logs.

## Configuration

See `.env.example`. Every value is read through `app/config.py` (pydantic-settings), so nothing is
hardcoded. Changing `GEMINI_MODEL` is enough to switch models — an unavailable model produces a
clear `model_unavailable` error instead of a silent fallback.

## Tests

```bat
.venv\Scripts\activate
pytest -q
```

The suite mocks the analyzer (`tests/conftest.py::FakeAnalyzer`), so **no paid Gemini calls** are
made. Covered: health/config, valid PNG/JPEG uploads, corrupt image, unsupported type, oversized
upload, tiny image, missing API key, quota and invalid-response errors, region forwarding, schema
normalisation and the rate limiter.

## Production notes

- Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Set `ALLOWED_ORIGINS` to the deployed frontend origin(s).
- The service stores no images and needs no database or volume.
- The rate limiter is per-process; use a shared store (e.g. Redis) for multi-instance deployments.
