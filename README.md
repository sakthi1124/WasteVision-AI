# WasteVision AI — Intelligent Waste Identification & Disposal Assistant

WasteVision AI identifies waste items from a camera capture or an uploaded photo and returns a
structured, safety-aware disposal report. Images are analysed with the **Google Gemini API** through
a **FastAPI** backend; the browser never sees the API key.

> AI results are best-effort estimates. Disposal rules vary by municipality — always confirm with
> your local waste collection guidelines.

---

## 1. Features

- **Camera scanning** — `navigator.mediaDevices.getUserMedia()`, rear camera preferred, camera
  switch button when several cameras exist, capture → review → retake → analyse. Tracks are
  released when you leave the page; permission is only requested after you click "Open camera".
- **Image upload** — drag & drop or file picker, JPG/JPEG/PNG/WEBP, configurable maximum size,
  preview with replace/remove, client and server validation.
- **Gemini analysis** — one image per request (no continuous frame streaming), structured JSON
  output, validated with Pydantic before it reaches the UI.
- **Rich report** — category, material, material certainty, recyclability, reusability,
  compostability, hazard status, ordered disposal steps, preparation, environmental context,
  warnings, uncertainty handling.
- **Uncertainty first** — uncertain results hide disposal guidance behind an explicit
  "show cautious guidance" action and ask for a clearer photo.
- **Scan history** — stored in `localStorage` (no images, no server database), open/delete/clear.
- **Insights dashboard** — totals, category distribution, recyclable/organic/hazardous counts,
  recent scans, all computed from your locally saved scans.
- **Manual region selector** — country/state/city, default India, no GPS access.
- **Privacy** — no image persistence, no accounts, no analytics, no background uploads.

## 2. Tech stack

| Layer    | Technology |
| -------- | ---------- |
| Frontend | React 18, Vite 5, TypeScript, Tailwind CSS, React Router, Lucide icons, native fetch |
| Backend  | Python 3.11+, FastAPI, Pydantic v2, `google-genai`, Pillow, Uvicorn, python-dotenv |
| AI       | Google Gemini (multimodal image input, JSON output) |
| Tests    | pytest (backend), Vitest + Testing Library (frontend) |

## 3. Project structure

```
WasteVision-AI/
├── backend/
│   ├── app/
│   │   ├── api/routes.py              # /api/health, /api/config, /api/analyze
│   │   ├── core/rate_limit.py         # per-client sliding window limiter
│   │   ├── core/logging.py            # logging + API-key redaction
│   │   ├── schemas/waste.py           # enums + validated WasteAnalysis model
│   │   ├── services/gemini_service.py # the only place that talks to Gemini
│   │   ├── services/prompts.py        # system instruction + prompt
│   │   ├── utils/image_validation.py  # real image validation / re-encoding
│   │   ├── config.py                  # env-driven settings
│   │   └── main.py                    # FastAPI app, CORS, error handlers
│   ├── tests/                         # pytest suite (Gemini is mocked)
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/                # Navbar, CameraScanner, AnalysisResult, …
│   │   ├── hooks/                     # useCamera, useImageUpload, useWasteAnalysis, useScanHistory
│   │   ├── pages/                     # Landing, Scanner, History, Dashboard
│   │   ├── services/api.ts            # typed API client
│   │   ├── types/                     # response models mirrored in TS
│   │   └── utils/                     # image, storage, format, camera errors, regions
│   ├── package.json
│   └── .env.example
├── .gitignore
└── README.md
```

## 4. Local setup on Windows 11

Prerequisites: **Node.js 18+** and **Python 3.11+**.

### 4.1 Backend

```bat
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```

Edit `backend\.env` and set at least:

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
```

Get a key from <https://aistudio.google.com/apikey>. Then start the API:

```bat
uvicorn app.main:app --reload --port 8000
```

- API: <http://localhost:8000>
- Swagger UI: <http://localhost:8000/docs>

> **If `python` opens the Microsoft Store** instead of running Python, the App Execution Alias is
> shadowing your install. Either disable that alias (Settings → Apps → Advanced app settings →
> App execution aliases) or call the interpreter explicitly, e.g.
> `"%LOCALAPPDATA%\Programs\Python\Python311\python.exe" -m venv .venv`. Alternatively use
> `py -3.11 -m venv .venv`.

> A backend `.env` file already exists with an **empty** key so the app boots. Until you add a key,
> `/api/config` and `/api/health` work and `/api/analyze` returns a clear `503 not_configured`.

### 4.2 Frontend

In a second terminal:

```bat
cd frontend
npm install
copy .env.example .env
npm run dev
```

Open <http://localhost:5173>. If your backend runs elsewhere, set `VITE_API_BASE_URL` in
`frontend\.env` (for example `https://wastevision-api.onrender.com`).

> Camera access requires HTTPS or `http://localhost`. The Vite dev server is pinned to
> `127.0.0.1:5173`, which browsers treat as a secure context.

### 4.3 Environment variables

`backend/.env`

| Variable | Default | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | *(empty)* | Gemini API key — backend only |
| `GEMINI_MODEL` | `gemini-2.5-flash` | Any current Gemini model with image input + JSON output |
| `MAX_UPLOAD_SIZE_MB` | `10` | Server-side upload limit |
| `ALLOWED_ORIGINS` | `http://localhost:5173` | Comma-separated CORS origins |
| `API_TIMEOUT_SECONDS` | `60` | Per-request Gemini timeout |
| `MAX_IMAGE_DIMENSION` | `1600` | Images are downscaled before analysis |
| `RATE_LIMIT_REQUESTS` / `RATE_LIMIT_WINDOW_SECONDS` | `20` / `60` | Basic per-IP rate limit |
| `DEFAULT_REGION` | `India` | Default region suggested by `/api/config` |
| `LOG_LEVEL` | `INFO` | Logging verbosity |

`frontend/.env`

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | Public backend URL. **Never** put secrets in `VITE_*` variables. |

If the configured model is unavailable, the backend returns
`model_unavailable` with a descriptive message; it never silently switches models.

## 5. API

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | `{"status": "ok"}` |
| `GET` | `/api/config` | Public config: formats, limits, features, disclaimer. No secrets. |
| `POST` | `/api/analyze` | `multipart/form-data`: `image` (required), `region` (optional) |
| `GET` | `/docs` | Swagger UI |

Example:

```bash
curl -X POST http://localhost:8000/api/analyze ^
  -F "image=@bottle.jpg;type=image/jpeg" ^
  -F "region=Chennai, Tamil Nadu, India"
```

Success:

```json
{
  "success": true,
  "analysis": {
    "item_name": "Plastic water bottle",
    "material": "Likely PET plastic",
    "material_certainty": "high",
    "waste_category": "plastic",
    "recyclability": "potentially_recyclable",
    "reusability": "reusable_if_clean_and_safe",
    "compostable": false,
    "hazardous": false,
    "hazard_status": "none",
    "confidence": 0.91,
    "uncertain": false,
    "disposal_steps": ["Empty the bottle", "..."],
    "preparation": "Remove remaining liquid",
    "environmental_impact": "...",
    "warnings": [],
    "local_guidance_note": "Disposal rules vary by municipality...",
    "multiple_items": [],
    "follow_up_question": null
  }
}
```

Error envelope (never contains stack traces or secrets):

```json
{
  "success": false,
  "error": { "code": "quota_exceeded", "message": "…", "retryable": true }
}
```

Codes include `invalid_image`, `unsupported_type`, `file_too_large`, `image_too_small`,
`invalid_request`, `rate_limited`, `quota_exceeded`, `ai_timeout`, `ai_unavailable`,
`ai_auth_error`, `model_unavailable`, `invalid_ai_response`, `blocked_image`, `not_configured`.

### Server-side validation

Every upload is validated independently of the browser: declared MIME type, real format detected by
Pillow, file size, minimum dimensions and pixel-count (decompression-bomb guard). Images are
re-encoded to JPEG (EXIF stripped, transparency flattened, downscaled) **in memory** and are never
written to disk. Rate limiting and logging happen without exposing the API key.

## 6. Tests

```bat
cd backend
.venv\Scripts\activate
pytest -q

cd ..\frontend
npm test
```

- Backend: health/config, valid upload, corrupt image, unsupported type, oversized upload, tiny
  image, missing key (503), Gemini quota/invalid-response errors, region forwarding, schema
  normalisation, rate limiter. Gemini is replaced with a fake — no paid calls.
- Frontend: image validation, camera error mapping, history persistence, result rendering
  (including uncertainty and hazard states).

## 7. Deployment

### 7.1 Backend (Render / Railway / Fly.io)

1. Push the repository to GitHub.
2. Create a **Web Service** with root directory `backend`.
3. Build command:
   ```bash
   pip install -r requirements.txt
   ```
4. Start command (bind to the provider's `$PORT`):
   ```bash
   uvicorn app.main:app --host 0.0.0.0 --port $PORT
   ```
5. Environment variables:
   - `GEMINI_API_KEY` (secret)
   - `GEMINI_MODEL=gemini-2.5-flash`
   - `ALLOWED_ORIGINS=https://your-frontend.vercel.app` (comma-separated, no trailing slash)
   - `MAX_UPLOAD_SIZE_MB=10`, `API_TIMEOUT_SECONDS=60`
6. Verify `https://<backend>/api/health` returns `{"status":"ok"}` and `/docs` loads.

The backend writes nothing to disk, so no volume is required. Rate limiting is in-process; run a
single instance or swap `app/core/rate_limit.py` for a Redis-backed store when scaling out.

### 7.2 Frontend (Vercel)

1. Import the repository, set **Root Directory** to `frontend`.
2. Framework preset: **Vite**. Build `npm run build`, output `dist` (already in `vercel.json`).
3. Add environment variable `VITE_API_BASE_URL=https://<your-backend-host>`.
4. Deploy. `vercel.json` rewrites deep links (`/scan`, `/history`) to `index.html`.
5. Update `ALLOWED_ORIGINS` on the backend to the deployed Vercel URL and redeploy the backend.

Camera permissions only work on the HTTPS Vercel URL (or localhost). Never add the Gemini key to
Vercel — the browser bundle would expose it.

## 8. Privacy & safety notes

- The camera starts only after a click and is stopped on unmount or "Stop camera".
- Nothing is uploaded until you press **Analyse waste**.
- Uploaded bytes are processed in memory; no image is stored permanently.
- History contains report text only and lives in your browser's `localStorage`.
- Region is chosen manually — GPS is never requested.
- The UI states clearly that results are AI estimates and may be wrong.
- Hazardous categories (batteries, chemicals, medical) are flagged and never routed to household
  bins; the report tells you to follow official disposal instructions.

## 9. Troubleshooting

| Symptom | Fix |
| --- | --- |
| "We could not reach the WasteVision service" | Backend not running or `VITE_API_BASE_URL` wrong. Check `/api/health`. |
| `not_configured` (503) | `GEMINI_API_KEY` missing in `backend/.env`; restart uvicorn. |
| `model_unavailable` | `GEMINI_MODEL` is retired/invalid — set a currently available model. |
| `quota_exceeded` | Gemini free-tier limit reached; wait and retry or enable billing. |
| CORS error in the browser console | Add the exact origin (scheme + host + port) to `ALLOWED_ORIGINS`. |
| Camera permission denied | Allow camera for the site in browser settings; HTTPS/localhost required. |
| `python` opens Microsoft Store | Use the full interpreter path or `py -3.11` (see 4.1). |
