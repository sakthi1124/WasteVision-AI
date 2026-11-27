import { Camera, ImageUp, Lock, ScanLine, ShieldCheck, Sparkles } from "lucide-react";
import { useRef, useState } from "react";

import { AnalysisResult } from "../components/AnalysisResult";
import { CameraScanner } from "../components/CameraScanner";
import { ImagePreview } from "../components/ImagePreview";
import { ImageUploader } from "../components/ImageUploader";
import { LoadingAnimation } from "../components/LoadingAnimation";
import { RegionSelector } from "../components/RegionSelector";
import { ScanButton } from "../components/ScanButton";
import { ErrorMessage } from "../components/ui/ErrorMessage";
import { useAppConfig } from "../hooks/useAppConfig";
import { useImageUpload } from "../hooks/useImageUpload";
import { useScanHistory } from "../hooks/useScanHistory";
import { useWasteAnalysis } from "../hooks/useWasteAnalysis";
import { API_BASE_URL } from "../services/api";
import type { RegionSelection, ScanSource } from "../types";
import { ACCEPT_ATTRIBUTE } from "../utils/image";
import { buildRegionLabel } from "../utils/regions";
import { readRegion, writeRegion } from "../utils/storage";

const STEPS = ["Capture", "Review", "Report"];

export default function ScannerPage() {
  const { config, unreachable } = useAppConfig();
  const upload = useImageUpload(config.max_upload_size_bytes);
  const analysis = useWasteAnalysis();
  const history = useScanHistory();

  const [cameraOpen, setCameraOpen] = useState(false);
  const [source, setSource] = useState<ScanSource | null>(null);
  const [region, setRegion] = useState<RegionSelection>(() => readRegion());
  const [savedId, setSavedId] = useState<string | null>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);

  const regionText = buildRegionLabel(region);
  const { file, previewUrl } = upload;
  const result = analysis.status === "success" ? analysis.analysis : null;

  const resetForNewImage = () => {
    setSavedId(null);
    analysis.reset();
  };

  const handleFileSelected = (next: File) => {
    if (upload.select(next)) {
      setSource("upload");
      setCameraOpen(false);
      resetForNewImage();
    }
  };

  const handleCaptured = (next: File) => {
    if (upload.select(next)) {
      setSource("camera");
      setCameraOpen(false);
      resetForNewImage();
    }
  };

  const handleRegionChange = (next: RegionSelection) => {
    setRegion(next);
    writeRegion(next);
  };

  const handleAnalyze = () => {
    if (!file) return;
    setSavedId(null);
    void analysis.analyze(file, regionText || undefined);
  };

  const handleRetake = () => {
    const wasCamera = source === "camera";
    upload.clear();
    resetForNewImage();
    setSource(null);
    setCameraOpen(wasCamera);
  };

  const handleScanAnother = () => {
    upload.clear();
    resetForNewImage();
    setSource(null);
    setCameraOpen(false);
  };

  const handleReplace = () => {
    if (source === "camera") {
      handleRetake();
    } else {
      replaceInputRef.current?.click();
    }
  };

  const handleSave = () => {
    if (!result || savedId) return;
    const entry = history.add(result, regionText || undefined);
    setSavedId(entry.id);
  };

  const step = result ? 3 : file ? 2 : 1;
  const errorHint =
    analysis.error?.code === "network_error"
      ? `Make sure the FastAPI backend is running at ${API_BASE_URL}.`
      : analysis.error?.code === "not_configured"
        ? "Add GEMINI_API_KEY to backend/.env and restart the server."
        : analysis.error?.code === "model_unavailable"
          ? "Set GEMINI_MODEL in backend/.env to a currently available model."
          : analysis.error?.code === "ai_auth_error"
            ? "Check that the backend API key is valid and active."
            : undefined;

  return (
    <div className="container-page py-8 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-jade">
            Waste scanner
          </span>
          <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">Analyse an item</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink/60 sm:text-base">
            Capture or upload one clear photo. Nothing is sent until you press Analyse.
          </p>
        </div>

        <ol className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide">
          {STEPS.map((label, index) => {
            const active = index + 1 <= step;
            return (
              <li key={label} className="flex items-center gap-2">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] ${
                    active ? "bg-forest text-lime" : "bg-line/60 text-ink/40"
                  }`}
                >
                  {index + 1}
                </span>
                <span className={active ? "text-pine" : "text-ink/35"}>{label}</span>
                {index < STEPS.length - 1 && <span className="h-px w-4 bg-line" />}
              </li>
            );
          })}
        </ol>
      </div>

      {unreachable && (
        <ErrorMessage
          className="mt-5"
          variant="warning"
          title="Backend configuration unavailable"
          message="We could not read the public configuration from the API."
          hint={`The app will use defaults. Start the backend at ${API_BASE_URL} to enable scanning.`}
        />
      )}

      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-start">
        <section className="card p-4 sm:p-5">
          {result ? (
            <AnalysisResult
              analysis={result}
              imageUrl={previewUrl}
              region={regionText || undefined}
              onScanAnother={handleScanAnother}
              onRetake={handleRetake}
              onSave={handleSave}
              saved={!!savedId}
            />
          ) : (
            <div className="space-y-4">
              {cameraOpen ? (
                <CameraScanner
                  onCapture={handleCaptured}
                  onClose={() => setCameraOpen(false)}
                  onUseUpload={() => setCameraOpen(false)}
                />
              ) : file && previewUrl ? (
                <ImagePreview
                  src={previewUrl}
                  fileName={file.name}
                  fileSize={file.size}
                  onReplace={handleReplace}
                  onRemove={handleScanAnother}
                />
              ) : (
                <div className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setCameraOpen(true)}
                      className="group flex min-h-[168px] flex-col items-center justify-center gap-2 rounded-3xl bg-forest p-6 text-center text-white transition hover:bg-pine"
                    >
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-lime">
                        <Camera className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <span className="text-sm font-semibold">Open camera</span>
                      <span className="text-xs text-white/60">
                        Rear camera preferred on mobile
                      </span>
                    </button>

                    <ImageUploader
                      onSelect={handleFileSelected}
                      maxSizeMb={config.max_upload_size_mb}
                      compact
                    />
                  </div>

                  <div className="flex h-16 items-center justify-center gap-2 rounded-2xl border border-dashed border-line text-xs text-ink/40">
                    <ImageUp className="h-4 w-4" aria-hidden="true" />
                    Drag &amp; drop works anywhere in the upload panel
                  </div>
                </div>
              )}

              {upload.error && (
                <ErrorMessage
                  title="That image cannot be used"
                  message={upload.error}
                  onRetry={upload.clearError}
                  retryLabel="Dismiss"
                />
              )}

              {analysis.status === "loading" && (
                <LoadingAnimation onCancel={analysis.cancel} />
              )}

              {analysis.status === "error" && analysis.error && (
                <ErrorMessage
                  title="Analysis failed"
                  message={analysis.error.message}
                  hint={errorHint}
                  code={analysis.error.code}
                  onRetry={analysis.error.retryable ? handleAnalyze : undefined}
                  retryLabel="Retry analysis"
                />
              )}

              {file && analysis.status !== "loading" && (
                <div className="flex flex-wrap items-center gap-2">
                  <ScanButton
                    onClick={handleAnalyze}
                    icon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
                  >
                    Analyse waste
                  </ScanButton>
                  <button type="button" onClick={handleScanAnother} className="btn-secondary">
                    Clear
                  </button>
                  <p className="w-full text-[11px] text-ink/45">
                    The image is sent to your WasteVision backend and analysed by Google Gemini.
                  </p>
                </div>
              )}

              <input
                ref={replaceInputRef}
                type="file"
                accept={ACCEPT_ATTRIBUTE}
                className="hidden"
                onChange={(event) => {
                  const next = event.target.files?.[0];
                  if (next) handleFileSelected(next);
                  if (replaceInputRef.current) replaceInputRef.current.value = "";
                }}
              />
            </div>
          )}
        </section>

        <aside className="space-y-4">
          <section className="card p-5">
            <div className="flex items-center gap-2">
              <ScanLine className="h-4 w-4 text-jade" aria-hidden="true" />
              <h2 className="text-sm font-semibold">Tips for a reliable scan</h2>
            </div>
            <ul className="mt-3 space-y-2 text-sm text-ink/65">
              <li>• Place one item inside the frame.</li>
              <li>• Use daylight or a lamp — avoid harsh shadows.</li>
              <li>• Photograph the part with any material markings.</li>
              <li>• Empty and rinse containers only after you scan.</li>
            </ul>
          </section>

          <section className="card p-5">
            <RegionSelector value={region} onChange={handleRegionChange} />
          </section>

          <section className="rounded-3xl bg-sage/60 p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-pine" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-forest">Privacy &amp; safety</h2>
            </div>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-ink/60">
              <li className="flex gap-2">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-pine" aria-hidden="true" />
                The camera only starts when you ask for it, and stops when you leave the scanner.
              </li>
              <li className="flex gap-2">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-pine" aria-hidden="true" />
                Images are processed in memory and are not stored permanently.
              </li>
              <li className="flex gap-2">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-pine" aria-hidden="true" />
                Scan history stays in this browser only.
              </li>
            </ul>
            <p className="mt-3 text-[11px] leading-relaxed text-ink/45">{config.disclaimer}</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
