import { Camera, CameraOff, ImageUp, Loader2, RefreshCw, SwitchCamera } from "lucide-react";
import { useEffect, useState } from "react";

import { useCamera } from "../hooks/useCamera";
import { CameraPreview } from "./CameraPreview";
import { ErrorMessage } from "./ui/ErrorMessage";

interface CameraScannerProps {
  onCapture: (file: File) => void;
  onClose: () => void;
  onUseUpload?: () => void;
}

export function CameraScanner({ onCapture, onClose, onUseUpload }: CameraScannerProps) {
  const camera = useCamera();
  const [busy, setBusy] = useState(false);
  const [captureError, setCaptureError] = useState<string | null>(null);

  const { start, stop } = camera;

  // The component only mounts after the user explicitly chooses the camera,
  // so requesting permission here is still user initiated.
  useEffect(() => {
    void start();
    return () => stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCapture = async () => {
    setBusy(true);
    setCaptureError(null);
    try {
      const file = await camera.capture();
      onCapture(file);
    } catch (error) {
      setCaptureError(error instanceof Error ? error.message : "The frame could not be captured.");
    } finally {
      setBusy(false);
    }
  };

  if (camera.issue) {
    return (
      <div className="space-y-4">
        <ErrorMessage
          title={camera.issue.title}
          message={camera.issue.message}
          hint={camera.issue.hint}
          variant="error"
        />
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-primary" onClick={() => void camera.start()}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Try camera again
          </button>
          {onUseUpload && (
            <button type="button" className="btn-secondary" onClick={onUseUpload}>
              <ImageUp className="h-4 w-4" aria-hidden="true" />
              Upload a photo instead
            </button>
          )}
          <button type="button" className="btn-ghost" onClick={onClose}>
            Back
          </button>
        </div>
      </div>
    );
  }

  const starting = camera.status === "starting" || camera.status === "idle";

  return (
    <div className="space-y-4">
      <CameraPreview videoRef={camera.videoRef} active={camera.status === "active"}>
        {starting && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-forest/80 text-white">
            <Loader2 className="h-8 w-8 animate-spin text-lime" aria-hidden="true" />
            <p className="text-sm font-medium">Starting camera...</p>
            <p className="max-w-xs text-center text-xs text-white/70">
              Allow camera access in the browser prompt to begin scanning.
            </p>
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-gradient-to-t from-forest/80 to-transparent px-5 pb-5 pt-10">
          <button
            type="button"
            onClick={() => {
              camera.stop();
              onClose();
            }}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25"
            aria-label="Stop camera"
            title="Stop camera"
          >
            <CameraOff className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => void handleCapture()}
            disabled={busy || camera.status !== "active"}
            aria-label="Capture photo"
            className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-white/40 bg-lime text-forest shadow-soft transition hover:brightness-105 active:scale-95 disabled:opacity-50"
          >
            {busy ? (
              <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
            ) : (
              <Camera className="h-6 w-6" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => void camera.switchCamera()}
            disabled={!camera.hasMultipleCameras}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25 disabled:opacity-30"
            aria-label="Switch camera"
            title={camera.hasMultipleCameras ? "Switch camera" : "Only one camera available"}
          >
            <SwitchCamera className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </CameraPreview>

      {captureError && (
        <ErrorMessage title="Capture failed" message={captureError} onRetry={() => void handleCapture()} />
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink/55">
        <p>Tip: use good lighting and keep the item centred.</p>
        {onUseUpload && (
          <button
            type="button"
            className="font-semibold text-jade underline-offset-2 hover:underline"
            onClick={() => {
              camera.stop();
              onUseUpload();
            }}
          >
            Upload a photo instead
          </button>
        )}
      </div>
    </div>
  );
}
